<?php

namespace App\Console\Commands;

use App\Models\TitikPeta;
use App\Models\ZonaRob;
use App\Services\Peta\OsmDesa;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Http;
use Throwable;

class ImporPetaOsm extends Command
{
    protected $signature = 'peta:impor-osm
        {--coba : Tampilkan hasil tanpa menyimpan}
        {--hapus-contoh-lama : Hapus titik dan zona Data Contoh lama yang bukan dari OpenStreetMap}
        {--radius=1500 : Radius pencarian (meter) bila batas desa tidak ada di OSM}
        {--maks-zona=6 : Jumlah zona permukiman terdekat pantai yang diambil}';

    protected $description = 'Isi Peta Desa dari OpenStreetMap: titik ATM, sekolah, masjid, klinik, dan lain-lain, serta zona permukiman dekat pantai';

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
        [$zona, $adaPantai] = $this->ambilZona($filter, $lat, $lon);

        $this->newLine();
        $this->info(count($titik).' titik ditemukan:');
        $this->table(['Kategori', 'Nama', 'Lintang', 'Bujur'], array_map(
            fn ($t) => [$t['kategori'], $t['nama'], $t['lintang'], $t['bujur']],
            $titik,
        ));

        $this->info(count($zona).' zona permukiman'.($adaPantai ? ' terdekat pantai' : '').':');
        $this->table(['Nama', 'Jarak ke pantai', 'Ambang contoh', 'Titik batas'], array_map(
            fn ($z) => [$z['nama'], $z['jarak_m'] === null ? '-' : round($z['jarak_m']).' m', $z['ambang'].' m', count($z['poligon'])],
            $zona,
        ));

        if (! $adaPantai) {
            $this->warn('Garis pantai tidak ditemukan di OSM sekitar desa; zona diurutkan tanpa jarak ke pantai.');
        }

        if ($zona === []) {
            $this->warn('Tidak ada area permukiman (landuse=residential) di OSM. Gambar zona manual di /admin/zona-rob.');
        }

        if ($this->option('coba')) {
            $this->warn('Mode --coba: tidak ada yang disimpan.');
            $this->saranEnv($lat, $lon);

            return self::SUCCESS;
        }

        if ($this->option('hapus-contoh-lama')) {
            $n = TitikPeta::query()->where('data_contoh', true)->whereNull('osm_id')->delete()
                + ZonaRob::query()->where('data_contoh', true)->whereNull('osm_id')->delete();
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

        foreach ($zona as $i => $z) {
            $ada = ZonaRob::query()->where('osm_id', $z['osm_id'])->first();

            // Ambang yang sudah diisi dari data lapangan (bukan Data Contoh) tidak ditimpa.
            if ($ada !== null && ! $ada->data_contoh) {
                $ada->update(['poligon' => $z['poligon']]);

                continue;
            }

            ZonaRob::query()->updateOrCreate(['osm_id' => $z['osm_id']], [
                'nama' => $z['nama'],
                'keterangan' => 'Batas dari area permukiman OpenStreetMap (© kontributor OpenStreetMap).',
                'poligon' => $z['poligon'],
                'ambang_msl_m' => $z['ambang'],
                'dasar_ambang' => 'Angka contoh untuk peragaan (zona lebih dekat pantai diberi ambang lebih rendah). Ganti dengan catatan genangan nyata.',
                'urutan' => $i,
                'diterbitkan' => true,
                'data_contoh' => true,
            ]);
        }

        $this->info('Tersimpan. Buka /peta-desa untuk melihat hasilnya.');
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
            ."nwr[\"leisure\"=\"slipway\"]{$f};nwr[\"man_made\"=\"pier\"]{$f};nwr[\"harbour\"]{$f};nwr[\"emergency\"=\"assembly_point\"]{$f};"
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
     * @return array{0: list<array<string, mixed>>, 1: bool}
     */
    private function ambilZona(string $f, float $lat, float $lon): array
    {
        $q = "[out:json][timeout:90];(way[\"landuse\"=\"residential\"]{$f};rel[\"landuse\"=\"residential\"]{$f};);out geom;"
            .sprintf('way["natural"="coastline"](around:6000,%.6f,%.6f);out geom;', $lat, $lon);

        $pantai = [];
        $calon = [];

        foreach ($this->overpass($q) ?? [] as $el) {
            if (($el['tags']['natural'] ?? null) === 'coastline') {
                $garis = array_map(fn ($g) => [(float) $g['lat'], (float) $g['lon']], $el['geometry'] ?? []);

                if (count($garis) > 1) {
                    $pantai[] = $garis;
                }

                continue;
            }

            $poligon = OsmDesa::poligon($el);

            if ($poligon !== []) {
                $calon[] = [
                    'osm_id' => $el['type'].'/'.$el['id'],
                    'nama_osm' => $el['tags']['name'] ?? null,
                    'poligon' => $poligon,
                ];
            }
        }

        foreach ($calon as &$c) {
            $c['jarak_m'] = OsmDesa::jarakKeGaris(OsmDesa::pusat($c['poligon']), $pantai);
        }
        unset($c);

        usort($calon, fn ($a, $b) => ($a['jarak_m'] ?? INF) <=> ($b['jarak_m'] ?? INF));
        $calon = array_slice($calon, 0, max(1, (int) $this->option('maks-zona')));

        foreach ($calon as $i => &$c) {
            $c['ambang'] = OsmDesa::ambangContoh($i);
            $c['nama'] = $c['nama_osm'] !== null
                ? mb_substr($c['nama_osm'], 0, 120)
                : 'Permukiman '.($i + 1).($c['jarak_m'] !== null ? ' (±'.(int) (round($c['jarak_m'] / 50) * 50).' m dari pantai)' : '');
        }
        unset($c);

        return [$calon, $pantai !== []];
    }

    /**
     * @return list<array<string, mixed>>|null
     */
    private function overpass(string $kueri): ?array
    {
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
