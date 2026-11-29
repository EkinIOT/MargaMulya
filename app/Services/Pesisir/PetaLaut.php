<?php

namespace App\Services\Pesisir;

/**
 * Peta prakiraan kondisi laut: setiap titik daerah tangkap dinilai pada beberapa waktu berangkat
 * dengan AnalisisMelaut yang sama dengan Cek Layak Melaut. Tidak ada penilaian baru di sini.
 *
 * Yang ditampilkan hanya TITIK SAMPEL (koordinat daerah tangkap). Tidak ada interpolasi antar titik,
 * jadi tidak ada area laut yang dinyatakan hijau hanya karena titik di dekatnya hijau.
 */
final class PetaLaut
{
    /** Waktu berangkat yang dinilai, dalam jam dari "sekarang" (dibulatkan ke jam terdekat). */
    public const LANGKAH_JAM = [0, 1, 2, 3, 6, 12, 24, 48];

    /**
     * @param  array<string, mixed>  $k  config('pesisir.melaut') + zona_waktu
     * @param  array<string, mixed>  $perahu  profil perahu terpilih
     * @param  array<string, array<string, mixed>>  $zonaSemua  kunci => zona (dengan 'kunci')
     * @param  array<string, array<string, mixed>>  $deret  kunci => cuaca, laut, laut_pesisir, laut_model_lain, ensembel
     * @param  array<string, mixed>  $bersama  bmkg_maritim, gempa, desa
     * @return array<string, mixed>
     */
    public static function susun(array $k, array $perahu, array $zonaSemua, array $deret, array $bersama, int $sekarang, ?int $durasiJam): array
    {
        $tz = (string) ($k['zona_waktu'] ?? 'Asia/Jakarta');
        // Sama dengan waktu berangkat bawaan Cek Layak Melaut, supaya langkah "Sekarang" identik dengan form.
        $dasar = Waktu::awalJam($sekarang + 1800);
        $titik = [];
        $sumber = [];
        $batasPerahu = null;

        foreach ($zonaSemua as $kunci => $zona) {
            $durasi = max(1, min(48, (int) ($durasiJam ?? $zona['durasi_jam'])));
            $perLangkah = [];

            foreach (self::LANGKAH_JAM as $jam) {
                $mulai = $dasar + $jam * 3600;
                $hasil = AnalisisMelaut::jalankan($k, $perahu, $zona, ($deret[$kunci] ?? []) + $bersama + [
                    'mulai' => $mulai, 'durasi_jam' => $durasi, 'sekarang' => $sekarang,
                ]);
                $perLangkah[] = self::ringkas($hasil, Waktu::iso($mulai, $tz));

                if ($jam === 0) {
                    $batasPerahu ??= $hasil['perahu'];

                    foreach ($hasil['sumber'] ?? [] as $s) {
                        $sumber[$s['nama']][] = $s['status'];
                    }
                }
            }

            $titik[] = [
                'kunci' => $kunci,
                'nama' => $zona['nama'],
                'singkat' => $zona['singkat'] ?? $zona['nama'],
                'lat' => (float) $zona['lat'],
                'lon' => (float) $zona['lon'],
                'sisi_m' => (int) round(1000 * (float) ($zona['sisi_km'] ?? 5.5)),
                'durasi_jam' => $durasi,
                'langkah' => $perLangkah,
            ];
        }

        return [
            'diperbarui' => Waktu::iso($sekarang, $tz),
            'diperbarui_label' => Waktu::label($sekarang, $tz),
            'zona_waktu' => $tz,
            'jenis_data' => 'prakiraan_model',
            'desa' => ['nama' => $bersama['desa']['nama'], 'lat' => (float) $bersama['desa']['lat'], 'lon' => (float) $bersama['desa']['lon']],
            'perahu' => $batasPerahu,
            'langkah' => array_map(fn (int $j) => [
                'jam' => $j,
                'waktu' => Waktu::iso($dasar + $j * 3600, $tz),
                'label' => Waktu::label($dasar + $j * 3600, $tz),
                'jam_wib' => Waktu::jam($dasar + $j * 3600, $tz),
            ], self::LANGKAH_JAM),
            'titik' => $titik,
            'sumber' => self::gabungSumber($sumber),
        ];
    }

    /**
     * Ringkasan satu titik pada satu waktu berangkat.
     * "kondisi" = keadaan laut tepat pada jam berangkat. "keputusan" = kelayakan seluruh perjalanan.
     *
     * @param  array<string, mixed>  $hasil  keluaran AnalisisMelaut::jalankan
     * @return array<string, mixed>
     */
    private static function ringkas(array $hasil, string $waktuBerangkat): array
    {
        $jam = $hasil['jam'][0] ?? null;
        $kondisi = $jam !== null && ($jam['waktu'] ?? null) === $waktuBerangkat ? [
            'status' => $jam['status'],
            'angin_kn' => $jam['angin_kn'],
            'hembusan_kn' => $jam['hembusan_kn'],
            'arah' => $jam['arah_angin'],
            'arah_derajat' => $jam['arah_angin_derajat'] ?? null,
            'gelombang_m' => $jam['gelombang_m'],
            'hujan_mm' => $jam['hujan_mm'],
        ] : null;

        $faktor = array_values(array_filter($hasil['indikator'] ?? [], fn ($i) => in_array($i['status'], [Level::BAHAYA, Level::WASPADA], true)));
        usort($faktor, fn ($a, $b) => Level::URUTAN_INDIKATOR[$b['status']] <=> Level::URUTAN_INDIKATOR[$a['status']]);

        return [
            'keputusan' => $hasil['keputusan'],
            'label' => $hasil['label'],
            'ringkasan' => $hasil['ringkasan'],
            'jendela' => $hasil['jendela']['label'] ?? null,
            'kondisi' => $kondisi,
            'faktor' => array_map(fn ($i) => [
                'nama' => $i['nama'],
                'status' => $i['status'],
                'pesan' => $i['pesan'] ?? null,
                'jam' => $i['jam'] ?? null,
            ], array_slice($faktor, 0, 4)),
            'data_kurang' => $hasil['data_kurang'] ?? [],
            'saran' => $hasil['saran'] ?? null,
        ];
    }

    /**
     * Sumber dianggap terbaca hanya bila terbaca di SEMUA titik.
     *
     * @param  array<string, list<string>>  $sumber
     * @return list<array{nama: string, status: string}>
     */
    private static function gabungSumber(array $sumber): array
    {
        $hasil = [];

        foreach ($sumber as $nama => $status) {
            $terbaca = count(array_filter($status, fn ($s) => $s === 'terbaca'));
            $hasil[] = [
                'nama' => $nama,
                'status' => $terbaca === count($status) ? 'terbaca' : ($terbaca === 0 ? 'tidak terbaca' : 'sebagian terbaca'),
            ];
        }

        return $hasil;
    }
}
