<?php

/*
 * Uji balik (backtest) dengan kejadian nyata. Butuh internet, tidak butuh basis data.
 *
 *   php tools/uji_balik.php            -> cetak hasil
 *   php tools/uji_balik.php --tulis    -> tulis docs/UJI_BALIK_PESISIR.md
 *
 * 1. Kecelakaan perahu/kapal karena gelombang (laporan Basarnas/media): apakah penilaian melaut
 *    untuk jam kejadian menghasilkan HATI-HATI atau TIDAK LAYAK? Data: Open-Meteo Historical Forecast
 *    API (prakiraan yang benar-benar tersedia saat itu, bukan reanalisis) dan Marine API (riwayat).
 * 2. Tanggal peringatan rob BMKG untuk Pesisir Utara Tangerang: apakah status rob minimal Waspada?
 *
 * Catatan jujur: koordinat kejadian adalah perkiraan dari nama perairan; ensembel, BMKG maritim, dan
 * gempa tidak ikut diuji (tidak ada arsipnya); jumlah kejadian kecil, jadi ini uji kewajaran, bukan
 * pengukuran akurasi statistik.
 */

use App\Services\Pesisir\AnalisisMelaut;
use App\Services\Pesisir\AnalisisRob;
use App\Services\Pesisir\DeretJam;
use App\Services\Pesisir\Level;

$akar = dirname(__DIR__);

if (is_file("{$akar}/vendor/autoload.php")) {
    require "{$akar}/vendor/autoload.php";
} else {
    spl_autoload_register(function (string $kelas) use ($akar) {
        if (str_starts_with($kelas, 'App\\')) {
            $berkas = $akar.'/app/'.str_replace('\\', '/', substr($kelas, 4)).'.php';

            if (is_file($berkas)) {
                require $berkas;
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

$cfg = require "{$akar}/config/pesisir.php";
$tz = 'Asia/Jakarta';

/** @return array<mixed>|null */
function ambil(string $url): ?array
{
    $konteks = stream_context_create(['http' => ['timeout' => 30, 'header' => "User-Agent: MargaMulya-uji-balik\r\n"]]);
    $teks = @file_get_contents($url, false, $konteks);
    $json = $teks === false ? null : json_decode($teks, true);

    return is_array($json) && ! ($json['error'] ?? false) ? $json : null;
}

// Kejadian nyata. Sumber dicantumkan; koordinat PERKIRAAN pusat perairan yang disebut.
$kecelakaan = [
    ['nama' => 'KM Putri Lancar Samudera tenggelam, Laut Jawa perairan Indramayu (18 awak)', 'waktu' => '2025-12-15 02:00',
        'lat' => -6.05, 'lon' => 108.40, 'perahu' => 'kapal_sedang', 'durasi' => 6,
        'sumber' => 'https://news.republika.co.id/berita/t7cnto377/kapal-tenggelam-dihempas-gelombang-tinggi-laut-jawa-10-nelayan-indramayu-hilang'],
    ['nama' => 'Kapal Pendi Jaya terbalik dihantam gelombang samping, Teluk Penyu Cilacap (9 ABK)', 'waktu' => '2026-07-27 12:30',
        'lat' => -7.76, 'lon' => 109.02, 'perahu' => 'kapal_kecil', 'durasi' => 4,
        'sumber' => 'https://www.metrotvnews.com/read/KvJCJdPd-kapal-nelayan-terbalik-dihantam-gelombang-di-cilacap-2-abk-tewas'],
    ['nama' => 'Kapal nelayan terbalik dihantam ombak besar, perairan Pulau Tinjil Pandeglang', 'waktu' => '2023-07-20 16:30',
        'lat' => -6.95, 'lon' => 105.80, 'perahu' => 'perahu', 'durasi' => 4,
        'sumber' => 'https://rri.co.id/banten/daerah/292863/kapal-nelayan-terhempas-di-perairan-tinjil-satu-abk-tewas'],
];

// Peringatan dini banjir pesisir BMKG yang menyebut Pesisir Utara Tangerang.
$peringatanRob = [
    ['periode' => ['2025-12-23', '2025-12-24'], 'sumber' => 'https://news.detik.com/berita/d-8262182/daftar-wilayah-potensi-banjir-pesisir-sampai-31-desember-cek-lokasinya'],
    ['periode' => ['2026-01-01', '2026-01-06'], 'sumber' => 'https://news.detik.com/berita/d-8283698/daftar-wilayah-potensi-banjir-pesisir-pada-30-desember-10-januari'],
    ['periode' => ['2026-01-18', '2026-01-22'], 'sumber' => 'https://bbmkg2.bmkg.go.id/wp-content/uploads/2026/01/Press-Release-17-22-Januari-2026.pdf'],
    ['periode' => ['2026-03-24', '2026-03-24'], 'sumber' => 'https://www.idxchannel.com/news/bmkg-keluarkan-peringatan-dini-banjir-rob-selama-libur-lebaran-2026/2'],
];

$hasilKecelakaan = [];

foreach ($kecelakaan as $e) {
    $t = (new DateTimeImmutable($e['waktu'], new DateTimeZone($tz)))->getTimestamp();
    $mulai = $t - 2 * 3600; // nilai jendela 2 jam sebelum s.d. sesudah kejadian
    $tgl = fn (int $ts) => gmdate('Y-m-d', $ts);
    $q = "latitude={$e['lat']}&longitude={$e['lon']}&start_date={$tgl($t - 2 * 86400)}&end_date={$tgl($t + 86400)}&timezone=Asia%2FJakarta";
    $cuaca = ambil("https://historical-forecast-api.open-meteo.com/v1/forecast?{$q}&hourly=wind_speed_10m,wind_gusts_10m,wind_direction_10m,precipitation,weather_code,visibility,cape,is_day&wind_speed_unit=kn");
    $laut = ambil("https://marine-api.open-meteo.com/v1/marine?{$q}&hourly=wave_height,wave_period,wave_direction,wind_wave_height,wind_wave_direction,swell_wave_height,swell_wave_direction,swell_wave_period,ocean_current_velocity,ocean_current_direction");
    $k = $cfg['melaut'] + ['zona_waktu' => $tz];
    $zona = ['kunci' => 'uji', 'nama' => 'lokasi kejadian', 'lat' => $e['lat'], 'lon' => $e['lon'], 'kedalaman_m' => 20, 'durasi_jam' => $e['durasi']];
    $r = AnalisisMelaut::jalankan($k, $k['perahu'][$e['perahu']] + ['kunci' => $e['perahu']], $zona, [
        'cuaca' => $cuaca ? DeretJam::dariOpenMeteo($cuaca, $tz) : null,
        'laut' => $laut ? DeretJam::dariOpenMeteo($laut, $tz) : null,
        'mulai' => $mulai, 'durasi_jam' => $e['durasi'], 'sekarang' => $mulai,
        'desa' => ['lat' => $e['lat'] - 0.05, 'lon' => $e['lon'], 'arah_hadap_pantai' => 0],
    ]);
    $angin = max(array_map(fn ($j) => $j['angin_kn'] ?? 0, $r['jam'] ?: [['angin_kn' => 0]]));
    $gel = max(array_map(fn ($j) => $j['gelombang_m'] ?? 0, $r['jam'] ?: [['gelombang_m' => 0]]));
    $tertangkap = in_array($r['keputusan'], [Level::HATI_HATI, Level::TIDAK_LAYAK], true);
    $hasilKecelakaan[] = [$e['nama'], $e['waktu'].' WIB', $r['label'], number_format($angin, 0).' kn / '.number_format($gel, 1).' m',
        $cuaca && $laut ? ($tertangkap ? 'tertangkap' : 'TERLEWAT') : 'data tidak terbaca'];
}

$hasilRob = [];
$k = $cfg['rob'] + ['zona_waktu' => $tz, 'arah_hadap_pantai' => $cfg['desa']['arah_hadap_pantai']];

foreach ($peringatanRob as $p) {
    [$awal, $akhir] = $p['periode'];
    $tAwal = (new DateTimeImmutable("{$awal} 00:00", new DateTimeZone($tz)))->getTimestamp();
    $tAkhir = (new DateTimeImmutable("{$akhir} 23:59", new DateTimeZone($tz)))->getTimestamp();
    $sekarang = $tAwal - 12 * 3600; // seolah dinilai sore sebelum periode peringatan
    $q = 'latitude='.$k['titik_laut']['lat'].'&longitude='.$k['titik_laut']['lon']
        .'&start_date='.gmdate('Y-m-d', $sekarang - 92 * 86400).'&end_date='.gmdate('Y-m-d', $tAkhir + 86400).'&timezone=Asia%2FJakarta';
    $laut = ambil("https://marine-api.open-meteo.com/v1/marine?{$q}&hourly=sea_level_height_msl,wave_height,wave_period");
    $r = AnalisisRob::jalankan($k, [
        'laut' => $laut ? DeretJam::dariOpenMeteo($laut, $tz) : null, 'cuaca' => null, 'sungai' => null, 'pengamatan' => null,
        'peringatan_bmkg' => null, 'ambang_msl_m' => null, 'ambang_tanggal' => null, 'sekarang' => $sekarang,
    ]);
    $dalam = array_filter($r['puncak'], fn ($pk) => $pk['unix'] >= $tAwal && $pk['unix'] <= $tAkhir);
    $level = $dalam !== [] ? Level::maksRob(...array_column($dalam, 'level')) : Level::TIDAK_DIKETAHUI;
    $persentil = $dalam !== [] ? max(array_column($dalam, 'persentil_92_hari')) : null;
    $hasilRob[] = ["{$awal} s.d. {$akhir}", Level::LABEL_ROB[$level], $persentil !== null ? "P{$persentil}" : '-',
        $laut ? (in_array($level, [Level::WASPADA, Level::SIAGA, Level::AWAS], true) ? 'tertangkap' : 'TERLEWAT') : 'data tidak terbaca'];
}

$tabel = function (array $kepala, array $baris): string {
    $out = '| '.implode(' | ', $kepala)." |\n|".str_repeat('---|', count($kepala))."\n";

    foreach ($baris as $b) {
        $out .= '| '.implode(' | ', $b)." |\n";
    }

    return $out;
};

$md = "# Uji balik fitur pesisir dengan kejadian nyata\n\n"
    .'Dibuat oleh `php tools/uji_balik.php --tulis` pada '.date('Y-m-d').". Data: Open-Meteo Historical Forecast API dan Marine API.\n\n"
    ."## 1. Kecelakaan karena gelombang: penilaian melaut 2 jam sebelum s.d. sesudah kejadian\n\n"
    .$tabel(['Kejadian', 'Waktu', 'Penilaian sistem', 'Angin / gelombang maks. model', 'Hasil'], $hasilKecelakaan)
    ."\n## 2. Peringatan rob BMKG Pesisir Utara Tangerang: status rob mode statistik (tanpa ambang desa)\n\n"
    .$tabel(['Periode peringatan BMKG', 'Status sistem', 'Persentil puncak', 'Hasil'], $hasilRob)
    ."\nKoordinat kejadian diperkirakan dari nama perairan; ensembel, BMKG maritim, dan gempa tidak diuji karena tidak ada arsipnya.\n"
    ."Jumlah kejadian kecil: hasil ini uji kewajaran, bukan ukuran akurasi.\n";

if (in_array('--tulis', $argv, true)) {
    file_put_contents("{$akar}/docs/UJI_BALIK_PESISIR.md", $md);
    echo "Ditulis ke docs/UJI_BALIK_PESISIR.md (rapikan dengan: npx vp check --fix)\n";
}

echo $md;
