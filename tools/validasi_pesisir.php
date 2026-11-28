<?php

/*
 * Validasi teknis fitur pesisir: skenario berlabel yang sengaja melanggar tiap indikator,
 * uji monotonik acak, dan pengecekan astronomi terhadap kejadian yang diketahui.
 *
 *   php tools/validasi_pesisir.php            -> cetak ringkasan
 *   php tools/validasi_pesisir.php --tulis    -> tulis docs/VALIDASI_PESISIR.md
 *
 * Tidak butuh internet maupun basis data.
 */

use App\Services\Pesisir\AnalisisMelaut;
use App\Services\Pesisir\AnalisisRob;
use App\Services\Pesisir\Astronomi;
use App\Services\Pesisir\DeretJam;
use App\Services\Pesisir\Level;
use App\Services\Pesisir\PemahamPesan;
use App\Services\Pesisir\Waktu;
use Tests\Pesisir\Skenario as S;

$akar = dirname(__DIR__);

if (is_file("{$akar}/vendor/autoload.php")) {
    require "{$akar}/vendor/autoload.php";
} else {
    spl_autoload_register(function (string $kelas) use ($akar) {
        foreach (['App\\' => 'app/', 'Tests\\' => 'tests/'] as $awalan => $folder) {
            if (str_starts_with($kelas, $awalan)) {
                $berkas = $akar.'/'.$folder.str_replace('\\', '/', substr($kelas, strlen($awalan))).'.php';

                if (is_file($berkas)) {
                    require $berkas;
                }
            }
        }
    });
}

if (! function_exists('env')) {
    function env(string $kunci, mixed $bawaan = null): mixed
    {
        $v = getenv($kunci);

        return $v === false ? $bawaan : $v;
    }
}

$cfg = S::config();
$kM = $cfg['melaut'] + ['zona_waktu' => 'Asia/Jakarta'];
$kR = $cfg['rob'] + ['zona_waktu' => 'Asia/Jakarta', 'arah_hadap_pantai' => 0];
$perahu = $kM['perahu']['perahu'] + ['kunci' => 'perahu'];
$zona = $kM['zona']['pesisir'] + ['kunci' => 'pesisir'];

function melaut(array $k, array $perahu, array $zona, array $data, int $durasi = 8): array
{
    return AnalisisMelaut::jalankan($k, $perahu, $zona, $data + [
        'cuaca' => S::cuaca(), 'laut' => S::laut(), 'gempa' => null, 'bmkg_maritim' => null,
        'mulai' => S::SEKARANG, 'durasi_jam' => $durasi, 'sekarang' => S::SEKARANG,
        'desa' => ['lat' => -6.03, 'lon' => 106.52],
    ]);
}

$angin = fn (float $kn) => S::cuaca(fn ($h, $v) => ['wind_speed_10m' => $kn, 'wind_gusts_10m' => $kn * 1.3] + $v);
$gel = fn (callable $f) => S::laut($f);

/* ------------------------------------------------------------------ */
/* 1. Layak melaut: satu skenario per indikator                       */
/* ------------------------------------------------------------------ */
$skenarioMelaut = [
    ['Tenang: angin 6 kn, gelombang 0,4 m', [], Level::LAYAK],
    ['Angin 13 kn (Beaufort 4, di bawah batas BMKG)', ['cuaca' => $angin(13)], Level::HATI_HATI],
    ['Angin 18 kn (> 15 kn batas BMKG perahu nelayan)', ['cuaca' => $angin(18)], Level::TIDAK_LAYAK],
    ['Hembusan 24 kn walau angin rata-rata 10 kn', ['cuaca' => S::cuaca(fn ($h, $v) => ['wind_speed_10m' => 10.0, 'wind_gusts_10m' => 24.0] + $v)], Level::TIDAK_LAYAK],
    ['Gelombang 1,0 m (di atas batas panjang kapal 8 m Jeong & Im)', ['laut' => $gel(fn ($h, $v) => ['wave_height' => 1.0, 'wave_period' => 8.0] + $v)], Level::HATI_HATI],
    ['Gelombang 1,5 m (> 1,25 m batas BMKG)', ['laut' => $gel(fn ($h, $v) => ['wave_height' => 1.5, 'wave_period' => 8.0] + $v)], Level::TIDAK_LAYAK],
    ['Ombak pendek curam 0,7 m periode 3 s', ['laut' => $gel(fn ($h, $v) => ['wave_height' => 0.7, 'wave_period' => 3.0] + $v)], Level::HATI_HATI],
    ['Gelombang silang (beda arah 120 derajat)', ['laut' => $gel(fn ($h, $v) => ['wind_wave_height' => 0.4, 'wind_wave_direction' => 0.0, 'swell_wave_height' => 0.4, 'swell_wave_direction' => 120.0] + $v)], Level::HATI_HATI],
    ['Arus 2,5 knot', ['laut' => $gel(fn ($h, $v) => ['ocean_current_velocity' => 2.5 * 1.852] + $v)], Level::HATI_HATI],
    ['Badai petir jam ke-5 (kode WMO 95)', ['cuaca' => S::cuaca(fn ($h, $v) => ['weather_code' => $h === 5 ? 95.0 : 1.0] + $v)], Level::TIDAK_LAYAK],
    ['Udara labil CAPE 2000 J/kg + hujan', ['cuaca' => S::cuaca(fn ($h, $v) => ['cape' => 2000.0, 'precipitation' => 2.0] + $v)], Level::HATI_HATI],
    ['Jarak pandang 150 m (kabut/hujan deras)', ['cuaca' => S::cuaca(fn ($h, $v) => ['visibility' => 150.0] + $v)], Level::TIDAK_LAYAK],
    ['Ensembel: 30% skenario angin > batas', ['ensembel' => S::ensembel(0.30)], Level::HATI_HATI],
    ['Ensembel: 60% skenario angin > batas', ['ensembel' => S::ensembel(0.60)], Level::TIDAK_LAYAK],
    ['Dua model gelombang tidak sepakat (0,4 vs 1,0 m)', ['laut_model_lain' => S::modelLain(['ecmwf_wam' => 1.0])], Level::HATI_HATI],
    ['Model pembanding 1,4 m (dipakai yang tertinggi)', ['laut_model_lain' => S::modelLain(['ncep_gfswave016' => 1.4])], Level::TIDAK_LAYAK],
    ['Laut cepat memburuk: ombak angin 0,3 -> 0,9 m dalam 6 jam', ['laut' => $gel(fn ($h, $v) => ['wind_wave_height' => $h < 3 ? 0.3 : 0.9] + $v)], Level::HATI_HATI],
    ['BMKG: gelombang sedang 1,25-2,5 m', ['bmkg_maritim' => [['mulai' => null, 'selesai' => null, 'kategori' => 'sedang', 'gelombang_min_m' => 1.25, 'gelombang_maks_m' => 2.5, 'angin_maks_kn' => 12.0, 'peringatan' => '']]], Level::TIDAK_LAYAK],
    ['Gempa berpotensi tsunami 200 km dari desa', ['gempa' => ['waktu_unix' => S::SEKARANG - 600, 'magnitudo' => 7.1, 'lat' => -7.5, 'lon' => 106.0, 'wilayah' => 'Selatan Jawa', 'potensi' => 'Berpotensi tsunami', 'tsunami' => true]], Level::TIDAK_LAYAK],
    ['Data gelombang tidak terbaca, angin tenang', ['laut' => null], Level::HATI_HATI],
    ['Semua data tidak terbaca', ['laut' => null, 'cuaca' => null], Level::TIDAK_DIKETAHUI],
    ['Tenang saat berangkat, angin 20 kn mulai jam ke-6', ['cuaca' => S::cuaca(fn ($h, $v) => ['wind_speed_10m' => $h >= 6 && $h < 30 ? 20.0 : 6.0] + $v)], Level::TIDAK_LAYAK],
];

$barisMelaut = [];
$lulusMelaut = 0;

foreach ($skenarioMelaut as [$nama, $data, $harapan]) {
    $r = melaut($kM, $perahu, $zona, $data);
    $ok = $r['keputusan'] === $harapan;
    $lulusMelaut += $ok ? 1 : 0;
    $pemicu = implode(', ', array_map(fn ($i) => $i['nama'], array_filter($r['indikator'], fn ($i) => in_array($i['status'], [Level::BAHAYA, Level::WASPADA], true))));
    $barisMelaut[] = [$nama, Level::LABEL_MELAUT[$harapan], $r['label'], $pemicu ?: '-', $ok ? 'lulus' : 'GAGAL'];
}

// Saran waktu: skenario terakhir harus menyebut "kondisi memburuk" (pulang sebelum jam ke-6).
$r = melaut($kM, $perahu, $zona, ['cuaca' => S::cuaca(fn ($h, $v) => ['wind_speed_10m' => $h >= 6 && $h < 30 ? 20.0 : 6.0] + $v)]);
$saranOk = ($r['saran']['pulang_sebelum'] ?? null) === Waktu::iso(S::SEKARANG + 6 * 3600) && isset($r['saran']['berangkat_tenang']);

/* ------------------------------------------------------------------ */
/* 2. Uji monotonik acak: memperburuk satu besaran tidak boleh        */
/*    membuat keputusan lebih baik.                                   */
/* ------------------------------------------------------------------ */
mt_srand(2026);
$urut = [Level::LAYAK => 0, Level::HATI_HATI => 1, Level::TIDAK_LAYAK => 2, Level::TIDAK_DIKETAHUI => 1];
$uji = 0;
$langgar = 0;

for ($i = 0; $i < 300; $i++) {
    $a = mt_rand(20, 200) / 10;
    $g = mt_rand(10, 180) / 100;
    $p = mt_rand(30, 90) / 10;
    $tambahA = mt_rand(1, 60) / 10;
    $tambahG = mt_rand(1, 60) / 100;
    $dasar = fn ($aa, $gg) => melaut($kM, $perahu, $zona, [
        'cuaca' => S::cuaca(fn ($h, $v) => ['wind_speed_10m' => $aa, 'wind_gusts_10m' => $aa * 1.3] + $v, 12),
        'laut' => S::laut(fn ($h, $v) => ['wave_height' => $gg, 'wave_period' => $p] + $v, 12),
    ], 6)['keputusan'];
    $k0 = $urut[$dasar($a, $g)];
    $k1 = $urut[$dasar($a + $tambahA, $g)];
    $k2 = $urut[$dasar($a, $g + $tambahG)];
    $uji += 2;
    $langgar += ($k1 < $k0 ? 1 : 0) + ($k2 < $k0 ? 1 : 0);
}

/* ------------------------------------------------------------------ */
/* 3. Banjir rob                                                      */
/* ------------------------------------------------------------------ */
$rob = function (array $data) use ($kR) {
    return AnalisisRob::jalankan($kR, $data + [
        'laut' => S::mukaAir(), 'cuaca' => S::cuacaRob(), 'sungai' => null, 'pengamatan' => null,
        'peringatan_bmkg' => null, 'ambang_msl_m' => null, 'ambang_tanggal' => null, 'sekarang' => S::SEKARANG,
    ]);
};
$dasar = S::mukaAir();
$jp = S::jamPuncakTertinggi($dasar);
// Anomali di sekitar puncak tertinggi (Gaussian lebar 3 jam), seperti kenaikan karena angin/tekanan.
$anomali = fn (float $m) => fn (int $h) => $m * exp(-(($h - $jp) ** 2) / 18);
$puncakDasar = max(array_column($dasar->rentang(S::SEKARANG, S::SEKARANG + 72 * 3600), 'sea_level_height_msl'));

$skenarioRob = [
    ['Pasang perbani: 7 hari ke depan 15 cm lebih rendah', ['laut' => S::mukaAir(fn (int $h) => $h >= 0 ? -0.15 : 0.0)], [Level::AMAN]],
    ['Pasang tertinggi 3 bulan (K1, O1, M2 sejajar), tanpa anomali', [], [Level::SIAGA]],
    ['Anomali +0,25 m di puncak pasang', ['laut' => S::mukaAir($anomali(0.25))], [Level::SIAGA]],
    ['Hujan lebat 60 mm/hari saat pasang perbani di atas median', ['laut' => S::mukaAir(fn (int $h) => $h >= 0 ? -0.05 : 0.0), 'cuaca' => S::cuacaRob(fn ($h) => $h >= 0 && $h < 12 ? 5.0 : 0.0)], [Level::WASPADA]],
    ['Anomali +0,25 m + hujan 30 mm saat pasang', ['laut' => S::mukaAir($anomali(0.25)), 'cuaca' => S::cuacaRob(fn ($h) => abs($h - $jp) <= 3 ? 5.0 : 0.0)], [Level::AWAS]],
    ['Anomali +0,9 m (> MHHW + 0,8 m, ambang sedang NOAA)', ['laut' => S::mukaAir($anomali(0.9))], [Level::AWAS]],
    ['Peringatan BMKG aktif saat pasang perbani', ['laut' => S::mukaAir(fn (int $h) => $h >= 0 ? -0.15 : 0.0), 'peringatan_bmkg' => ['mulai' => S::SEKARANG - 86400, 'selesai' => S::SEKARANG + 5 * 86400, 'catatan' => null]], [Level::WASPADA]],
    ['Peringatan BMKG aktif + pasang tertinggi 3 bulan', ['peringatan_bmkg' => ['mulai' => S::SEKARANG - 86400, 'selesai' => S::SEKARANG + 5 * 86400, 'catatan' => null]], [Level::AWAS]],
    ['Terkalibrasi: puncak 5 cm di bawah ambang desa', ['ambang_msl_m' => $puncakDasar + 0.05 + 0.03], [Level::WASPADA]],
    ['Terkalibrasi: puncak 10 cm di atas ambang desa', ['ambang_msl_m' => $puncakDasar + 0.03 - 0.10], [Level::SIAGA]],
    ['Terkalibrasi: puncak 40 cm di atas ambang desa', ['ambang_msl_m' => $puncakDasar + 0.03 - 0.40], [Level::AWAS]],
    ['Tide gauge: air teramati 25 cm di atas model saat pasang perbani', ['laut' => S::mukaAir(fn (int $h) => $h >= 0 ? -0.15 : 0.0), 'pengamatan' => DeretJam::dariBaris(array_combine(
        range(S::SEKARANG - 72 * 3600, S::SEKARANG, 3600),
        array_map(fn ($ts) => ['muka_air' => 1.5 + ($dasar->nilai($ts, 'sea_level_height_msl') ?? 0) + ($ts >= S::SEKARANG - 3 * 3600 ? 0.25 : 0.0)], range(S::SEKARANG - 72 * 3600, S::SEKARANG, 3600)),
    ))], [Level::WASPADA, Level::SIAGA]],
    ['Data muka air tidak terbaca', ['laut' => null], [Level::TIDAK_DIKETAHUI]],
];

$barisRob = [];
$lulusRob = 0;

foreach ($skenarioRob as [$nama, $data, $harapan]) {
    $r = $rob($data);
    $ok = in_array($r['status'], $harapan, true);
    $lulusRob += $ok ? 1 : 0;
    $barisRob[] = [$nama, implode(' / ', array_map(fn ($l) => Level::LABEL_ROB[$l], $harapan)), $r['label'], $r['mode'], $ok ? 'lulus' : 'GAGAL'];
}

/* ------------------------------------------------------------------ */
/* 4. Astronomi terhadap kejadian yang diketahui                      */
/* ------------------------------------------------------------------ */
$astro = [];

foreach ([
    ['Gerhana matahari cincin (bulan baru)', '2026-02-17 12:12 UTC', 'Bulan baru'],
    ['Gerhana bulan total (purnama)', '2026-03-03 11:33 UTC', 'Purnama'],
    ['Super New Moon peringatan rob BMKG', '2026-07-14 09:44 UTC', 'Bulan baru'],
] as [$nama, $waktu, $jenis]) {
    $t = strtotime($waktu);
    $r = Astronomi::ringkasan($t);
    $selisih = abs($r['syzygy_terdekat']['unix'] - $t) / 3600;
    $astro[] = [$nama, gmdate('Y-m-d H:i', $t).' UTC', $r['syzygy_terdekat']['jenis'], number_format($selisih, 1, ',', '').' jam',
        $r['super'] ? 'ya' : 'tidak', ($r['syzygy_terdekat']['jenis'] === $jenis && $selisih <= 2) ? 'lulus' : 'GAGAL'];
}

/* ------------------------------------------------------------------ */
/* 5. Pemahaman pesan                                                 */
/* ------------------------------------------------------------------ */
$zonaCfg = $cfg['melaut']['zona'];
$pesan = [
    ['besok subuh aman melaut ke pulau laki? perahu 3 GT', ['zona' => 'pulau_laki', 'perahu' => 'perahu']],
    ['jam 4 pagi berangkat, pulang jam 12 siang, kapal 7 gt', ['durasi_jam' => 8, 'perahu' => 'kapal_kecil']],
    ['nanti malam ombaknya tinggi ga di pulau pari', ['topik' => 'gelombang', 'zona' => 'pulau_pari']],
    ['ada rob ga 3 hari ini?', ['topik' => 'rob']],
    ['lusa jam 3 sore ke lancang 10 jam', ['zona' => 'pulau_lancang', 'durasi_jam' => 10]],
];
$lulusPesan = 0;
$barisPesan = [];

foreach ($pesan as [$teks, $harapan]) {
    $p = PemahamPesan::pahami($teks, S::SEKARANG - 12 * 3600, $zonaCfg);
    $ok = count(array_filter($harapan, fn ($v, $k) => $p[$k] !== $v, ARRAY_FILTER_USE_BOTH)) === 0;
    $lulusPesan += $ok ? 1 : 0;
    $barisPesan[] = [$teks, Waktu::label($p['mulai']), (string) ($p['durasi_jam'] ?? '-'), (string) ($p['perahu'] ?? '-'), (string) ($p['zona'] ?? '-'), $p['topik'], $ok ? 'lulus' : 'GAGAL'];
}

/* ------------------------------------------------------------------ */
$tabel = function (array $kepala, array $baris): string {
    $out = '| '.implode(' | ', $kepala)." |\n|".str_repeat('---|', count($kepala))."\n";

    foreach ($baris as $b) {
        $out .= '| '.implode(' | ', $b)." |\n";
    }

    return $out;
};

$md = "# Validasi teknis fitur pesisir (rob dan layak melaut)\n\n"
    .'Dibuat otomatis oleh `php tools/validasi_pesisir.php --tulis` pada '.date('Y-m-d').".\n"
    ."Data uji: deret per jam **sintetis berlabel** dengan bentuk yang sama seperti respons Open-Meteo/BMKG. Angka ini membuktikan\n"
    ."aturan bekerja sesuai rancangan; ketepatan di lapangan perlu diukur dengan kejadian nyata (laporan rob warga, catatan\n"
    ."kecelakaan perahu, tide gauge).\n\n"
    ."## 1. Layak melaut: satu skenario per indikator ({$lulusMelaut}/".count($skenarioMelaut)." lulus)\n\n"
    ."Perahu motor tempel < 5 GT (8 m), perairan dekat pantai, berangkat 04.00 WIB selama 8 jam.\n\n"
    .$tabel(['Skenario', 'Harapan', 'Hasil', 'Indikator pemicu', 'Status'], $barisMelaut)
    ."\nSaran waktu (kondisi memburuk jam ke-6 dan jam berangkat yang lebih tenang): ".($saranOk ? 'lulus' : 'GAGAL').".\n\n"
    ."## 2. Uji monotonik acak\n\n"
    ."300 rencana acak (angin 2-20 knot, gelombang 0,1-1,8 m, periode 3-9 detik). Untuk tiap rencana, angin atau gelombang\n"
    ."dinaikkan sedikit; keputusan tidak boleh menjadi lebih aman. Pelanggaran: **{$langgar} dari {$uji} perbandingan**.\n\n"
    ."## 3. Banjir rob ({$lulusRob}/".count($skenarioRob)." lulus)\n\n"
    ."Muka air sintetis 92 hari + 7 hari, pasang campuran condong tunggal (K1, O1 dominan; M2 kecil).\n\n"
    .$tabel(['Skenario', 'Harapan', 'Hasil', 'Mode', 'Status'], $barisRob)
    ."\n## 4. Astronomi terhadap kejadian yang diketahui\n\n"
    .$tabel(['Kejadian', 'Waktu acuan', 'Syzygy terhitung', 'Selisih', 'Bersamaan perigee', 'Status'], $astro)
    ."\nSuper New Moon 14 Juli 2026 adalah pemicu peringatan rob BMKG 8-22 Juli 2026; sistem juga menghitungnya bertepatan dengan perigee.\n\n"
    ."## 5. Pemahaman pesan nelayan ({$lulusPesan}/".count($pesan)." lulus)\n\n"
    ."Waktu acuan: Minggu 29 Nov 2026, 16.00 WIB.\n\n"
    .$tabel(['Pesan', 'Berangkat', 'Durasi (jam)', 'Perahu', 'Daerah', 'Topik', 'Status'], $barisPesan);

if (in_array('--tulis', $argv, true)) {
    file_put_contents("{$akar}/docs/VALIDASI_PESISIR.md", $md);
    echo "Ditulis ke docs/VALIDASI_PESISIR.md (rapikan dengan: npx vp check --fix)\n";
}

echo $md;
$gagal = (count($skenarioMelaut) - $lulusMelaut) + (count($skenarioRob) - $lulusRob) + (count($pesan) - $lulusPesan) + $langgar + ($saranOk ? 0 : 1)
    + count(array_filter($astro, fn ($a) => end($a) !== 'lulus'));
exit($gagal === 0 ? 0 : 1);
