<?php

namespace App\Console\Commands;

use App\Models\TitikPeta;
use App\Services\Peta\OsmDesa;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Throwable;

class ImporPetaOsm extends Command
{
    protected $signature = 'peta:impor-osm
        {--coba : Tampilkan hasil tanpa menyimpan}
        {--hapus-contoh-lama : Hapus titik Data Contoh lama yang bukan dari OpenStreetMap}
        {--radius=1500 : Radius pencarian (meter) bila batas desa tidak ada di OSM}';

    protected $description = 'Isi peta wisata dari OpenStreetMap: titik ATM, sekolah, masjid, klinik, pasar, dan lain-lain';

    /** Kotak kasar pesisir utara Kabupaten Tangerang, supaya tidak tertukar dengan Marga Mulya di daerah lain. */
    private const KOTAK = '-6.16,106.40,-5.95,106.70';

    private const NAMA = '^(desa )?marga ?mulya$';

    private const SERVER = [
        'https://overpass-api.de/api/interpreter',
        'https://overpass.kumi.systems/api/interpreter',
        'https://overpass.private.coffee/api/interpreter',
    ];

    public function handle(): int
    {
        $this->info('Mencari Desa Marga Mulya di OpenStreetMap...');
        $desa = $this->cariDesa();

        if ($desa === null) {
            $this->error('Desa Marga Mulya tidak ditemukan di OpenStreetMap (atau server Overpass tidak bisa dihubungi).');

            return self::FAILURE;
        }

        [$lat, $lon] = $desa['pusat'];
        $this->line(sprintf('Ditemukan: %s (%s), pusat %.6f, %.6f', $desa['nama'], $desa['jenis'], $lat, $lon));

        $filter = $desa['area'] !== null
            ? "(area:{$desa['area']})"
            : sprintf('(around:%d,%.6f,%.6f)', (int) $this->option('radius'), $lat, $lon);

        $titik = $this->ambilTitik($filter);

        $this->newLine();
        $this->info(count($titik).' titik ditemukan:');
        $this->table(['Kategori', 'Nama', 'Lintang', 'Bujur'], array_map(
            fn ($t) => [$t['kategori'], $t['nama'], $t['lintang'], $t['bujur']],
            $titik,
        ));

        if ($this->option('coba')) {
            $this->warn('Mode --coba: tidak ada yang disimpan.');
            $this->saranEnv($lat, $lon);

            return self::SUCCESS;
        }

        if ($this->option('hapus-contoh-lama')) {
            $n = TitikPeta::query()->where('data_contoh', true)->whereNull('osm_id')->delete();
            $this->line("{$n} data contoh lama dihapus.");
        }

        foreach ($titik as $i => $t) {
            TitikPeta::query()->updateOrCreate(['osm_id' => $t['osm_id']], [
                'nama' => $t['nama'],
                'kategori' => $t['kategori'],
                'keterangan' => OsmDesa::ATRIBUSI,
                'alamat' => $t['alamat'],
                'jam' => $t['jam'],
                'lintang' => $t['lintang'],
                'bujur' => $t['bujur'],
                'urutan' => $i,
                'diterbitkan' => true,
                'data_contoh' => false,
            ]);
        }

        $this->info('Tersimpan. Buka /wisata#peta untuk melihat hasilnya.');
        $this->saranEnv($lat, $lon);

        return self::SUCCESS;
    }

    /**
     * @return array{nama: string, jenis: string, pusat: array{0: float, 1: float}, area: ?int}|null
     */
    private function cariDesa(): ?array
    {
        $q = sprintf('[out:json][timeout:60];(rel["boundary"="administrative"]["name"~"%1$s",i](%2$s);node["place"]["name"~"%1$s",i](%2$s););out tags center;', self::NAMA, self::KOTAK);
        $hasil = $this->overpass($q);

        if ($hasil === null) {
            return null;
        }

        $rel = null;
        $node = null;

        foreach ($hasil as $el) {
            if ($el['type'] === 'relation' && isset($el['center'])) {
                $rel ??= $el;
            }

            if ($el['type'] === 'node') {
                $node ??= $el;
            }
        }

        if ($rel !== null) {
            return [
                'nama' => $rel['tags']['name'] ?? 'Marga Mulya',
                'jenis' => 'batas desa',
                'pusat' => [(float) $rel['center']['lat'], (float) $rel['center']['lon']],
                'area' => 3600000000 + (int) $rel['id'],
            ];
        }

        if ($node !== null) {
            return [
                'nama' => $node['tags']['name'] ?? 'Marga Mulya',
                'jenis' => 'titik nama tempat, dipakai radius '.$this->option('radius').' m',
                'pusat' => [(float) $node['lat'], (float) $node['lon']],
                'area' => null,
            ];
        }

        return null;
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function ambilTitik(string $f): array
    {
        $q = "[out:json][timeout:90];("
            ."nwr[\"amenity\"~\"^(atm|bank|bureau_de_change|school|kindergarten|college|university|clinic|doctors|hospital|pharmacy|dentist|marketplace|townhall|community_centre|place_of_worship|police|post_office|fuel|toilets|ferry_terminal)$\"]{$f};"
            ."nwr[\"shop\"]{$f};nwr[\"craft\"]{$f};nwr[\"healthcare\"]{$f};nwr[\"office\"=\"government\"]{$f};"
            ."nwr[\"leisure\"=\"slipway\"]{$f};nwr[\"man_made\"=\"pier\"]{$f};nwr[\"harbour\"]{$f};"
            .');out tags center;';

        $titik = [];

        foreach ($this->overpass($q) ?? [] as $el) {
            $t = OsmDesa::titik($el);

            if ($t !== null) {
                $titik[$t['osm_id']] = $t;
            }
        }

        $hasil = array_values($titik);
        usort($hasil, fn ($a, $b) => [$a['kategori'], $a['nama']] <=> [$b['kategori'], $b['nama']]);

        return $hasil;
    }

    /**
     * @return list<array<string, mixed>>|null
     */
    private function overpass(string $kueri): ?array
    {
        // Server Overpass sering sibuk (502/504/429). Coba tiap server, ulangi sampai 3 putaran.
        for ($putaran = 1; $putaran <= 3; $putaran++) {
            foreach (self::SERVER as $url) {
                try {
                    $res = Http::asForm()
                        ->withHeaders(['User-Agent' => 'MargaMulya-PetaDesa/1.0 (situs desa, impor sekali jalan)'])
                        ->timeout(100)
                        ->post($url, ['data' => $kueri]);

                    if ($res->successful() && is_array($res->json('elements'))) {
                        return $res->json('elements');
                    }

                    $this->warn("Overpass {$url} menjawab {$res->status()}, mencoba server lain...");
                } catch (Throwable $e) {
                    $this->warn("Overpass {$url} gagal ({$e->getMessage()}), mencoba server lain...");
                }
            }

            if ($putaran < 3) {
                $this->line("Semua server sibuk. Menunggu 15 detik lalu mencoba lagi (putaran {$putaran} dari 3)...");
                sleep(15);
            }
        }

        return null;
    }

    private function saranEnv(float $lat, float $lon): void
    {
        $this->newLine();
        $this->line('Pusat desa untuk cuaca dan peta (tambahkan ke .env lokal dan Environment Variables Vercel):');
        $this->line(sprintf('PESISIR_DESA_LAT=%.6f', $lat));
        $this->line(sprintf('PESISIR_DESA_LON=%.6f', $lon));
    }
}
