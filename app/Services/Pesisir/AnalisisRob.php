<?php

namespace App\Services\Pesisir;

use DateTimeImmutable;
use DateTimeZone;

/**
 * Deteksi banjir rob (banjir pesisir) untuk Desa Marga Mulya.
 *
 * Muka air total (TWL) per jam = muka air model (pasang surut + efek barometer + anomali muka laut,
 * Open-Meteo/Météo-France SMOC) + wave setup (Stockdon 2006) + wind setup dekat pantai.
 *
 * Status tiap puncak pasang ditentukan dengan prinsip "beberapa bukti saling menguatkan"
 * (seperti PasporKebun): tidak satu indikator pun menurunkan status, dan data utama yang gagal
 * dibaca tidak pernah menghasilkan "Aman".
 *
 * 1. Ambang terkalibrasi (bila ada): TWL dibanding muka air saat rob benar-benar terjadi di desa.
 * 2. Ambang statistik (selalu dihitung): persentil puncak pasang terhadap 92 hari terakhir pada
 *    model yang sama. Karena dibandingkan dengan model itu sendiri, bias model di pesisir saling
 *    menghapus (anomali, bukan nilai mutlak).
 * 3. Peringatan resmi BMKG (diisi admin): minimal Waspada; bila model juga tinggi, naik satu tingkat.
 * 4. Majemuk: hujan di sekitar puncak pasang atau debit sungai tinggi menaikkan satu tingkat
 *    (air hujan dan sungai tertahan saat laut pasang).
 * 5. Astronomi (fase, perigee, deklinasi) menambah keyakinan, dan menjadi satu-satunya perkiraan
 *    bila data model tidak terbaca (status tetap "Tidak diketahui", bukan "Aman").
 */
final class AnalisisRob
{
    /**
     * @param  array<string, mixed>  $k  config('pesisir.rob') + desa + zona_waktu
     * @param  array<string, mixed>  $data  laut, cuaca, sungai (DeretJam|null), peringatan_bmkg, ambang_msl_m, ambang_tanggal, sekarang
     * @return array<string, mixed>
     */
    public static function jalankan(array $k, array $data): array
    {
        $sekarang = Waktu::awalJam((int) $data['sekarang']);
        $zona = $k['zona_waktu'] ?? 'Asia/Jakarta';
        /** @var DeretJam|null $laut */
        $laut = $data['laut'] ?? null;
        /** @var DeretJam|null $cuaca */
        $cuaca = $data['cuaca'] ?? null;
        /** @var DeretJam|null $sungai */
        $sungai = $data['sungai'] ?? null;
        $peringatan = $data['peringatan_bmkg'] ?? null;
        $sumber = [];
        $catatan = [];

        if ($laut === null || ! $laut->punya('sea_level_height_msl')) {
            return self::modeAstronomis($k, $sekarang, $zona, $peringatan);
        }

        $sumber[] = ['nama' => 'Open-Meteo Marine (Météo-France SMOC: pasang surut, efek barometer, anomali muka laut; MFWAM: gelombang)', 'status' => 'terbaca'];
        $sumber[] = ['nama' => 'Open-Meteo Forecast (angin dan hujan)', 'status' => $cuaca && ! $cuaca->kosong() ? 'terbaca' : 'tidak terbaca'];
        $sumber[] = ['nama' => 'Open-Meteo Flood (GloFAS v4, debit sungai)', 'status' => $sungai && ! $sungai->kosong() ? 'terbaca' : 'tidak terbaca'];
        $sumber[] = ['nama' => 'Peringatan dini banjir pesisir BMKG (diisi admin desa)', 'status' => $peringatan ? 'aktif' : 'tidak ada'];

        // Klimatologi: muka air harian maksimum hari-hari yang sudah lewat.
        $maksHarian = [];

        foreach ($laut->rentang(PHP_INT_MIN, $sekarang - 1) as $ts => $v) {
            if ($v['sea_level_height_msl'] === null) {
                continue;
            }

            $hari = Waktu::hari($ts, $zona);
            $maksHarian[$hari] = max($maksHarian[$hari] ?? -INF, $v['sea_level_height_msl']);
        }

        // Datum pasang dari riwayat yang sama: MHHW (rata-rata pasang tertinggi harian) dan MLLW.
        $minHarian = [];

        foreach ($laut->rentang(PHP_INT_MIN, $sekarang - 1) as $ts => $v) {
            if ($v['sea_level_height_msl'] !== null) {
                $hari = Waktu::hari($ts, $zona);
                $minHarian[$hari] = min($minHarian[$hari] ?? INF, $v['sea_level_height_msl']);
            }
        }

        $mhhw = $maksHarian !== [] ? array_sum($maksHarian) / count($maksHarian) : null;
        $mllw = $minHarian !== [] ? array_sum($minHarian) / count($minHarian) : null;

        $statistikAktif = count($maksHarian) >= 30;
        // Ambang dampak nasional NOAA (Sweet dkk. 2018): minor ~0,5 m dan sedang ~0,8 m di atas MHHW.
        $noaaMinor = $statistikAktif ? $mhhw + $k['noaa_minor_di_atas_mhhw_m'] : null;
        $noaaSedang = $statistikAktif ? $mhhw + $k['noaa_sedang_di_atas_mhhw_m'] : null;
        $pWaspada = $statistikAktif ? Satuan::persentil(array_values($maksHarian), $k['persentil_waspada']) : null;
        $pSiaga = $statistikAktif ? Satuan::persentil(array_values($maksHarian), $k['persentil_siaga']) : null;
        $pMedian = $statistikAktif ? Satuan::persentil(array_values($maksHarian), 50) : null;

        if (! $statistikAktif) {
            $catatan[] = 'Riwayat muka air model kurang dari 30 hari, jadi ambang statistik belum dipakai.';
        }

        // Ambang terkalibrasi, digeser oleh penurunan muka tanah sejak tanggal kalibrasi.
        $ambang = isset($data['ambang_msl_m']) ? (float) $data['ambang_msl_m'] : null;

        if ($ambang !== null && ! empty($data['ambang_tanggal']) && $k['penurunan_tanah_cm_per_tahun'] > 0) {
            $tahun = max(0, ($sekarang - (int) $data['ambang_tanggal']) / (365.25 * 86400));
            $ambang -= $k['penurunan_tanah_cm_per_tahun'] / 100 * $tahun;
            $catatan[] = sprintf('Ambang diturunkan %s cm karena penurunan muka tanah %s cm/tahun sejak kalibrasi.',
                Satuan::angka($k['penurunan_tanah_cm_per_tahun'] * $tahun, 1), Satuan::angka($k['penurunan_tanah_cm_per_tahun'], 1));
        }

        // Koreksi dari tide gauge (bila ada): selisih pengamatan - model 3 jam terakhir, setelah
        // beda datum dihapus dengan rata-rata 72 jam, diteruskan ke depan dan meluruh (e-folding 12 jam).
        $koreksi = self::koreksiPengamatan($laut, $data['pengamatan'] ?? null, $sekarang);

        if ($koreksi !== null) {
            $catatan[] = sprintf('Koreksi tide gauge: air laut teramati %s cm %s model saat ini.',
                Satuan::angka(abs($koreksi) * 100, 0), $koreksi >= 0 ? 'di atas' : 'di bawah');
        }

        // Analisis harmonik (cara NOAA/UKHO/UTide) dari riwayat model: memisahkan pasang astronomis
        // dari bagian non-pasang, dan dasar prospek 30 hari.
        $harmoni = Harmoni::analisis(array_map(fn ($v) => $v['sea_level_height_msl'], $laut->rentang(PHP_INT_MIN, $sekarang - 1)));

        // Ketidakpastian muka air (σ). Cara NOAA P-Surge: galat dianggap normal. Bila ada tide gauge,
        // σ diukur dari sebaran selisih pengamatan - model; bila tidak, nilai bawaan config.
        $sigma = self::sigmaPengamatan($laut, $data['pengamatan'] ?? null, $sekarang) ?? (float) $k['sigma_muka_air_m'];

        // Deret muka air total ke depan (7 hari).
        $deret = [];
        $setupAda = $laut->punya('wave_height');

        foreach ($laut->rentang($sekarang, $sekarang + 7 * 86400) as $ts => $v) {
            if ($v['sea_level_height_msl'] === null) {
                continue;
            }

            $hs = $v['wave_height'] ?? null;
            $periode = $v['swell_wave_peak_period'] ?? $v['wind_wave_peak_period'] ?? $v['wave_period'] ?? null;
            $setup = ($hs !== null && $periode !== null)
                ? Fisika::waveSetup($hs, $periode, $k['kemiringan_pantai'])['setup_m'] : 0.0;
            $angin = $cuaca?->nilai($ts, 'wind_speed_10m');
            $arah = $cuaca?->nilai($ts, 'wind_direction_10m');
            $setupAngin = ($angin !== null && $arah !== null)
                ? Fisika::windSetup($angin, $arah, $k['arah_hadap_pantai'], $k['fetch_dekat_pantai_m'], $k['kedalaman_pantai_m']) : 0.0;

            $tambahanPengamatan = $koreksi !== null ? $koreksi * exp(-($ts - $sekarang) / (12 * 3600)) : 0.0;
            $slTerkoreksi = $v['sea_level_height_msl'] + $tambahanPengamatan;

            $deret[$ts] = [
                'muka_air_model' => $slTerkoreksi,
                'koreksi_pengamatan' => $tambahanPengamatan,
                'wave_setup' => $setup,
                'wind_setup' => $setupAngin,
                'twl' => $slTerkoreksi + $setup + $setupAngin,
                'hs' => $hs,
                'angin_ms' => $angin,
                'arah_angin' => $arah,
            ];
        }

        if ($deret === []) {
            return self::modeAstronomis($k, $sekarang, $zona, $peringatan);
        }

        if (! $setupAda) {
            $catatan[] = 'Tinggi gelombang tidak terbaca; wave setup dianggap nol.';
        }

        // Puncak pasang: nilai tertinggi dalam jendela ±5 jam (pasang campuran condong tunggal: 1-2 puncak per hari).
        $waktuDeret = array_keys($deret);
        $puncak = [];

        foreach ($waktuDeret as $i => $ts) {
            $tertinggi = true;

            for ($j = max(0, $i - 5); $j <= min(count($waktuDeret) - 1, $i + 5); $j++) {
                if ($j !== $i && $deret[$waktuDeret[$j]]['twl'] > $deret[$ts]['twl']) {
                    $tertinggi = false;
                    break;
                }
            }

            // Lewati "puncak" palsu di ujung deret yang masih naik/turun.
            if ($tertinggi && $i > 0 && $i < count($waktuDeret) - 1) {
                $puncak[] = $ts;
            }
        }

        $hasilPuncak = [];

        foreach ($puncak as $ts) {
            $hasilPuncak[] = self::nilaiPuncak($k, $ts, $deret[$ts], $zona, [
                'ambang' => $ambang,
                'p_waspada' => $pWaspada,
                'p_siaga' => $pSiaga,
                'p_median' => $pMedian,
                'harmoni' => $harmoni,
                'sigma' => $sigma,
                'noaa_minor' => $noaaMinor,
                'noaa_sedang' => $noaaSedang,
                'maks_harian' => array_values($maksHarian),
                'cuaca' => $cuaca,
                'sungai' => $sungai,
                'peringatan' => $peringatan,
            ]);
        }

        if ($koreksi !== null) {
            $sumber[] = ['nama' => 'Tide gauge IOC Sea Level Monitoring Facility (koreksi real-time)', 'status' => 'terbaca'];
        }

        $mode = $ambang !== null ? 'terkalibrasi' : ($statistikAktif ? 'statistik' : 'model_tanpa_ambang');

        if ($mode === 'model_tanpa_ambang') {
            $catatan[] = 'Belum ada ambang terkalibrasi maupun riwayat cukup; status hanya dari peringatan BMKG dan astronomi.';
        }

        // Status 72 jam ke depan.
        $dalam72 = array_values(array_filter($hasilPuncak, fn ($p) => $p['unix'] <= $sekarang + 72 * 3600));
        $status = Level::maksRob(...array_map(fn ($p) => $p['level'], $dalam72 ?: $hasilPuncak));

        // Tanpa ambang apa pun, "aman" tidak bisa dibuktikan.
        if ($mode === 'model_tanpa_ambang' && $status === Level::AMAN) {
            $status = Level::TIDAK_DIKETAHUI;
        }

        // Puncak yang menentukan status (paling awal dengan tingkat tertinggi dalam 72 jam).
        $berikut = null;

        foreach ($dalam72 ?: $hasilPuncak as $p) {
            if ($p['level'] === $status) {
                $berikut = $p;
                break;
            }
        }

        $berikut ??= $hasilPuncak[0] ?? null;
        $keyakinan = match ($mode) {
            'terkalibrasi' => ($berikut && $berikut['astronomi']['skor'] >= 1) || $peringatan ? 'tinggi' : 'sedang',
            'statistik' => 'sedang',
            default => 'rendah',
        };

        $kini = $deret[$waktuDeret[0]];

        return [
            'status' => $status,
            'label' => Level::LABEL_ROB[$status],
            'ringkasan' => self::ringkasan($status, $berikut, $mode),
            'mode' => $mode,
            'keyakinan' => $keyakinan,
            'diperbarui' => Waktu::iso($sekarang, $zona),
            'saat_ini' => [
                'waktu' => Waktu::iso($waktuDeret[0], $zona),
                'muka_air_total_m' => round($kini['twl'], 2),
                'muka_air_model_m' => round($kini['muka_air_model'], 2),
            ],
            'puncak_berikut' => $berikut,
            'puncak' => $hasilPuncak,
            'ambang' => [
                'terkalibrasi_m' => $ambang !== null ? round($ambang, 2) : null,
                'statistik_waspada_m' => $pWaspada !== null ? round($pWaspada, 2) : null,
                'statistik_siaga_m' => $pSiaga !== null ? round($pSiaga, 2) : null,
                'noaa_minor_m' => $noaaMinor !== null ? round($noaaMinor, 2) : null,
                'noaa_sedang_m' => $noaaSedang !== null ? round($noaaSedang, 2) : null,
                'mhhw_m' => $mhhw !== null ? round($mhhw, 2) : null,
                'mllw_m' => $mllw !== null ? round($mllw, 2) : null,
                'hari_riwayat' => count($maksHarian),
                'datum' => 'MSL global model Open-Meteo (bukan LAT/peta laut)',
                'ketidakpastian_sigma_m' => round($sigma, 3),
            ],
            'harmonik' => $harmoni ? [
                'formzahl' => $harmoni->formzahl() !== null ? round($harmoni->formzahl(), 2) : null,
                'tipe' => $harmoni->formzahl() !== null ? Harmoni::tipe($harmoni->formzahl()) : null,
                'rms_sisa_m' => round($harmoni->rmsSisa, 3),
                'jumlah_jam' => $harmoni->jumlahData,
                'konstituen' => array_map(fn ($v) => ['amplitudo_m' => round($v['amplitudo'], 3), 'fase_derajat' => round($v['fase'], 1)], $harmoni->konstanta),
            ] : null,
            'deret' => array_map(fn ($ts) => [
                'waktu' => Waktu::iso($ts, $zona),
                'muka_air_total_m' => round($deret[$ts]['twl'], 3),
                'muka_air_model_m' => round($deret[$ts]['muka_air_model'], 3),
            ], $waktuDeret),
            'tindakan' => self::tindakan($status),
            'sumber' => $sumber,
            'catatan' => array_merge($catatan, [
                'Model pasang surut Open-Meteo beresolusi ±8 km dan ketelitiannya terbatas di pesisir; pakai kalibrasi dari kejadian rob nyata.',
                'Situs ini tidak menggantikan peringatan dini resmi BMKG dan BPBD Kabupaten Tangerang.',
            ]),
        ];
    }

    /**
     * @param  array<string, mixed>  $k
     * @param  array<string, mixed>  $titik
     * @param  array<string, mixed>  $c
     * @return array<string, mixed>
     */
    private static function nilaiPuncak(array $k, int $ts, array $titik, string $zona, array $c): array
    {
        $alasan = [];
        $twl = $titik['twl'];
        $sl = $titik['muka_air_model'];
        $persentil = $c['maks_harian'] !== [] ? Satuan::peringkatPersentil($c['maks_harian'], $sl) : null;
        $kedalaman = null;

        // 1-2. Ambang terkalibrasi atau statistik.
        if ($c['ambang'] !== null) {
            $a = $c['ambang'];
            $kedalaman = max(0, $twl - $a);
            $level = match (true) {
                $twl >= $a + $k['tambahan_awas_m'] => Level::AWAS,
                $twl >= $a => Level::SIAGA,
                $twl >= $a - $k['pita_waspada_m'] => Level::WASPADA,
                default => Level::AMAN,
            };
            $alasan[] = sprintf('Muka air total %s m %s ambang rob desa %s m.', Satuan::angka($twl, 2),
                $twl >= $a ? 'melewati' : 'di bawah', Satuan::angka($a, 2));

            // Statistik hanya boleh menaikkan ke Waspada bila ambang desa bilang aman (konservatif).
            if ($level === Level::AMAN && $c['p_siaga'] !== null && $sl >= $c['p_siaga']) {
                $level = Level::WASPADA;
                $alasan[] = 'Puncak pasang termasuk tertinggi 3 bulan terakhir.';
            }
        } elseif ($c['p_waspada'] !== null) {
            $level = match (true) {
                $sl >= $c['p_siaga'] => Level::SIAGA,
                $sl >= $c['p_waspada'] => Level::WASPADA,
                default => Level::AMAN,
            };
            $alasan[] = sprintf('Puncak pasang lebih tinggi dari %s%% hari dalam %d hari terakhir (model yang sama).',
                Satuan::angka($persentil, 0), count($c['maks_harian']));

            // Ambang besaran (bukan frekuensi) gaya NOAA, relatif terhadap MHHW model.
            if ($c['noaa_sedang'] !== null && $twl >= $c['noaa_sedang']) {
                $level = Level::AWAS;
                $alasan[] = sprintf('Muka air total %s m di atas pasang tinggi rata-rata lebih dari %s m (ambang banjir sedang NOAA).',
                    Satuan::angka($twl, 2), Satuan::angka($k['noaa_sedang_di_atas_mhhw_m'], 1));
            } elseif ($c['noaa_minor'] !== null && $twl >= $c['noaa_minor']) {
                $level = Level::maksRob($level, Level::SIAGA);
                $alasan[] = sprintf('Muka air total melewati ambang banjir pasang ringan NOAA (MHHW + %s m).', Satuan::angka($k['noaa_minor_di_atas_mhhw_m'], 1));
            }
        } else {
            $level = Level::AMAN;
        }

        // 3. Peringatan resmi BMKG.
        $p = $c['peringatan'];

        if ($p && $ts >= ($p['mulai'] ?? PHP_INT_MIN) && $ts <= ($p['selesai'] ?? PHP_INT_MAX)) {
            $level = $level === Level::AMAN ? Level::WASPADA : Level::naikRob($level);
            $alasan[] = 'BMKG menerbitkan peringatan dini banjir pesisir untuk Pesisir Utara Tangerang.'
                .(! empty($p['catatan']) ? ' '.$p['catatan'] : '');
        }

        // 4. Majemuk: hujan dan debit sungai.
        $hujanJendela = $c['cuaca']?->jumlah($ts - 6 * 3600, $ts + 3 * 3600, 'precipitation');
        $mulaiHari = (new DateTimeImmutable('@'.$ts))->setTimezone(new DateTimeZone($zona))->setTime(0, 0)->getTimestamp();
        $hujanHarian = $c['cuaca']?->jumlah($mulaiHari, $mulaiHari + 86399, 'precipitation');
        $rasioDebit = null;

        if ($c['sungai'] && ! $c['sungai']->kosong()) {
            $lalu = array_filter(array_column($c['sungai']->rentang(PHP_INT_MIN, $ts - 86400), 'river_discharge'), fn ($v) => $v !== null);
            $median = Satuan::persentil(array_values($lalu), 50);
            $debit = $c['sungai']->nilai($mulaiHari, 'river_discharge', 86400);

            if ($median && $debit !== null) {
                $rasioDebit = $debit / $median;
            }
        }

        $majemuk = [];

        if ($hujanJendela !== null && $hujanJendela >= $k['hujan_jendela_mm']) {
            $majemuk[] = sprintf('hujan %s mm di sekitar jam pasang', Satuan::angka($hujanJendela, 0));
        }

        if ($rasioDebit !== null && $rasioDebit >= $k['rasio_debit_tinggi']) {
            $majemuk[] = sprintf('debit sungai %s kali median 3 bulan', Satuan::angka($rasioDebit, 1));
        }

        if ($majemuk !== [] && $level !== Level::AMAN) {
            $level = Level::naikRob($level);
            $alasan[] = 'Naik satu tingkat: '.implode(' dan ', $majemuk).'; air dari darat tertahan saat laut pasang.';
        } elseif ($level === Level::AMAN && $hujanHarian !== null && $hujanHarian >= $k['hujan_harian_lebat_mm']
            && $c['p_median'] !== null && $sl >= $c['p_median']) {
            $level = Level::WASPADA;
            $alasan[] = sprintf('Hujan lebat %s mm sehari bersamaan dengan pasang di atas rata-rata: genangan sulit surut.', Satuan::angka($hujanHarian, 0));
        }

        // Pasang astronomis vs non-pasang (harmonik), dan peluang melewati ambang (P-Surge).
        $astronomis = $c['harmoni']?->ramal($ts);
        $nonPasang = $astronomis !== null ? $titik['muka_air_model'] - $astronomis : null;

        if ($nonPasang !== null && $nonPasang >= $k['non_pasang_info_m']) {
            $alasan[] = sprintf('Air %s cm di atas pasang astronomis: dorongan angin, tekanan rendah, atau anomali muka laut.',
                Satuan::angka($nonPasang * 100, 0));
        }

        $peluang = [];

        foreach (['ambang_desa' => $c['ambang'], 'siaga_statistik' => $c['p_siaga'], 'noaa_minor' => $c['noaa_minor']] as $nama => $batas) {
            if ($batas !== null) {
                $peluang[$nama] = round(Harmoni::peluangLewat($twl, $batas, $c['sigma']), 2);
            }
        }

        $peluangDesa = $peluang['ambang_desa'] ?? 0.0;

        if ($level === Level::AMAN && $peluangDesa >= $k['peluang_waspada']) {
            $level = Level::WASPADA;
            $alasan[] = sprintf('Peluang air melewati ambang desa %s%% (ketidakpastian ±%s cm).',
                Satuan::angka($peluangDesa * 100, 0), Satuan::angka($c['sigma'] * 100, 0));
        }

        // 5. Astronomi (pendukung).
        $astro = Astronomi::ringkasan($ts);
        $skor = Astronomi::skor($astro, $k['formzahl']);

        if ($skor['alasan'] !== []) {
            $alasan[] = 'Astronomi: '.implode('; ', $skor['alasan']).'.';
        }

        return [
            'unix' => $ts,
            'waktu' => Waktu::iso($ts, $zona),
            'label_waktu' => Waktu::label($ts, $zona),
            'level' => $level,
            'label' => Level::LABEL_ROB[$level],
            'muka_air_total_m' => round($twl, 2),
            'komponen' => [
                'pasang_surut_model_m' => round($sl, 2),
                'wave_setup_m' => round($titik['wave_setup'], 2),
                'wind_setup_m' => round($titik['wind_setup'], 3),
                'koreksi_tide_gauge_m' => round($titik['koreksi_pengamatan'], 3),
                'pasang_astronomis_m' => $astronomis !== null ? round($astronomis, 2) : null,
                'non_pasang_m' => $nonPasang !== null ? round($nonPasang, 2) : null,
            ],
            'persentil_92_hari' => $persentil !== null ? round($persentil, 0) : null,
            'peluang_lewat' => $peluang,
            'perkiraan_genangan_m' => $kedalaman !== null ? round($kedalaman, 2) : null,
            'hujan_sekitar_puncak_mm' => $hujanJendela !== null ? round($hujanJendela, 1) : null,
            'rasio_debit_sungai' => $rasioDebit !== null ? round($rasioDebit, 2) : null,
            'astronomi' => [
                'skor' => $skor['skor'],
                'fase' => $astro['fase'],
                'deklinasi_bulan' => $astro['deklinasi_bulan'],
                'jarak_bulan_km' => $astro['jarak_bulan_km'],
            ],
            'alasan' => $alasan,
        ];
    }

    /**
     * Anomali non-pasang dari tide gauge: rata-rata (obs - model) 3 jam terakhir dikurangi
     * rata-rata (obs - model) 72 jam (menghapus beda datum stasiun vs model).
     */
    public static function koreksiPengamatan(DeretJam $laut, ?DeretJam $obs, int $sekarang): ?float
    {
        if ($obs === null || $obs->kosong()) {
            return null;
        }

        $selisih = [];

        foreach ($obs->rentang($sekarang - 72 * 3600, $sekarang) as $ts => $v) {
            $m = $laut->nilai($ts, 'sea_level_height_msl', 1800);

            if (($v['muka_air'] ?? null) !== null && $m !== null) {
                $selisih[$ts] = $v['muka_air'] - $m;
            }
        }

        if (count($selisih) < 24) {
            return null; // butuh minimal satu hari pengamatan untuk menghapus beda datum
        }

        $rataLama = array_sum($selisih) / count($selisih);
        $baru = array_filter($selisih, fn ($ts) => $ts >= $sekarang - 3 * 3600, ARRAY_FILTER_USE_KEY);

        if ($baru === []) {
            return null;
        }

        $anomali = array_sum($baru) / count($baru) - $rataLama;

        // Batasi agar data tide gauge yang rusak tidak mengacaukan prakiraan.
        return max(-0.5, min(0.5, $anomali));
    }

    /**
     * σ muka air dari tide gauge: simpangan baku (obs - model) 72 jam setelah rata-ratanya dihapus,
     * ditambah 5 cm untuk galat tide gauge dan wave setup. Null bila pengamatan kurang dari sehari.
     */
    public static function sigmaPengamatan(DeretJam $laut, ?DeretJam $obs, int $sekarang): ?float
    {
        if ($obs === null || $obs->kosong()) {
            return null;
        }

        $selisih = [];

        foreach ($obs->rentang($sekarang - 72 * 3600, $sekarang) as $ts => $v) {
            $m = $laut->nilai($ts, 'sea_level_height_msl', 1800);

            if (($v['muka_air'] ?? null) !== null && $m !== null) {
                $selisih[] = $v['muka_air'] - $m;
            }
        }

        if (count($selisih) < 24) {
            return null;
        }

        $rata = array_sum($selisih) / count($selisih);
        $var = array_sum(array_map(fn ($x) => ($x - $rata) ** 2, $selisih)) / (count($selisih) - 1);

        return sqrt($var + 0.05 ** 2);
    }

    /**
     * Prospek pasang tinggi 30 hari, mengikuti gagasan NOAA High Tide Flooding Outlook:
     * ramalan pasang astronomis (harmonik) + anomali muka laut rata-rata 30 hari terakhir.
     * Tidak memuat angin, hujan, atau gelombang, jadi hanya untuk perencanaan, bukan peringatan.
     *
     * @param  array<string, mixed>  $k
     * @param  array<string, mixed>  $data  laut (DeretJam), ambang_msl_m, sekarang
     * @return array<string, mixed>
     */
    public static function prospek(array $k, array $data, int $hari = 30): array
    {
        $sekarang = Waktu::awalJam((int) $data['sekarang']);
        $zona = $k['zona_waktu'] ?? 'Asia/Jakarta';
        /** @var DeretJam|null $laut */
        $laut = $data['laut'] ?? null;

        if ($laut === null || ! $laut->punya('sea_level_height_msl')) {
            return ['tersedia' => false, 'pesan' => 'Data muka air tidak terbaca.', 'hari' => []];
        }

        $lalu = array_map(fn ($v) => $v['sea_level_height_msl'], $laut->rentang(PHP_INT_MIN, $sekarang - 1));
        $harmoni = Harmoni::analisis($lalu);

        if ($harmoni === null) {
            return ['tersedia' => false, 'pesan' => 'Riwayat muka air kurang dari 15 hari untuk analisis harmonik.', 'hari' => []];
        }

        // Anomali muka laut: rata-rata (model - pasang astronomis) 30 hari terakhir.
        $sisa = [];

        foreach ($lalu as $ts => $sl) {
            if ($sl !== null && $ts >= $sekarang - 30 * 86400) {
                $sisa[] = $sl - $harmoni->ramal($ts);
            }
        }

        $anomali = $sisa !== [] ? array_sum($sisa) / count($sisa) : 0.0;
        $maksHarian = [];

        foreach ($lalu as $ts => $sl) {
            if ($sl !== null) {
                $h = Waktu::hari($ts, $zona);
                $maksHarian[$h] = max($maksHarian[$h] ?? -INF, $sl);
            }
        }

        $pWaspada = Satuan::persentil(array_values($maksHarian), $k['persentil_waspada']);
        $pSiaga = Satuan::persentil(array_values($maksHarian), $k['persentil_siaga']);
        $ambang = isset($data['ambang_msl_m']) ? (float) $data['ambang_msl_m'] : null;
        $sigma = (float) $k['sigma_muka_air_m'] + 0.05; // tanpa model cuaca: lebih tidak pasti
        $out = [];

        for ($d = 0; $d < $hari; $d++) {
            $awal = (int) (new DateTimeImmutable('@'.($sekarang + $d * 86400)))->setTimezone(new DateTimeZone($zona))->setTime(0, 0)->getTimestamp();
            $puncak = [$awal, -INF];

            for ($ts = $awal; $ts < $awal + 86400; $ts += 1800) {
                $h = $harmoni->ramal($ts) + $anomali;

                if ($h > $puncak[1]) {
                    $puncak = [$ts, $h];
                }
            }

            [$ts, $tinggi] = $puncak;
            $level = match (true) {
                $ambang !== null && $tinggi >= $ambang => Level::SIAGA,
                $ambang !== null && Harmoni::peluangLewat($tinggi, $ambang, $sigma) >= $k['peluang_waspada'] => Level::WASPADA,
                $ambang === null && $pSiaga !== null && $tinggi >= $pSiaga => Level::SIAGA,
                $ambang === null && $pWaspada !== null && $tinggi >= $pWaspada => Level::WASPADA,
                default => Level::AMAN,
            };
            $astro = Astronomi::skor(Astronomi::ringkasan($ts), $harmoni->formzahl() ?? $k['formzahl']);
            $out[] = [
                'tanggal' => Waktu::hari($ts, $zona),
                'puncak' => Waktu::iso($ts, $zona),
                'label_waktu' => Waktu::label($ts, $zona),
                'perkiraan_m' => round($tinggi, 2),
                'level' => $level,
                'label' => Level::LABEL_ROB[$level],
                'peluang_lewat_ambang_desa' => $ambang !== null ? round(Harmoni::peluangLewat($tinggi, $ambang, $sigma), 2) : null,
                'skor_astronomi' => $astro['skor'],
            ];
        }

        return [
            'tersedia' => true,
            'metode' => 'Ramalan harmonik 8 konstituen (+P1, K2 inferensi) dari 92 hari model, ditambah anomali muka laut 30 hari.',
            'anomali_muka_laut_m' => round($anomali, 3),
            'formzahl' => $harmoni->formzahl() !== null ? round($harmoni->formzahl(), 2) : null,
            'ambang' => ['desa_m' => $ambang, 'waspada_m' => $pWaspada !== null ? round($pWaspada, 2) : null, 'siaga_m' => $pSiaga !== null ? round($pSiaga, 2) : null],
            'hari' => $out,
            'catatan' => [
                'Prospek hanya memuat pasang astronomis dan anomali muka laut; angin, hujan, dan gelombang dinilai di status 7 hari.',
                'Siaga di prospek berarti pasang astronomis saja sudah mencapai ambang: rob sangat mungkin bila cuaca memburuk.',
            ],
        ];
    }

    /**
     * Data model tidak terbaca: hanya perkiraan astronomis, status tetap "Tidak diketahui".
     *
     * @param  array<string, mixed>  $k
     * @param  array<string, mixed>|null  $peringatan
     * @return array<string, mixed>
     */
    private static function modeAstronomis(array $k, int $sekarang, string $zona, ?array $peringatan): array
    {
        $hari = [];

        for ($d = 0; $d < 7; $d++) {
            $ts = $sekarang + $d * 86400;
            $r = Astronomi::ringkasan($ts);
            $s = Astronomi::skor($r, $k['formzahl']);
            $hari[] = [
                'tanggal' => Waktu::hari($ts, $zona),
                'skor_astronomi' => $s['skor'],
                'potensi' => $s['skor'] >= 2 ? 'pasang tinggi astronomis' : 'biasa',
                'alasan' => $s['alasan'],
            ];
        }

        $adaTinggi = count(array_filter($hari, fn ($h) => $h['skor_astronomi'] >= 2)) > 0;
        $teks = 'Data muka air laut tidak terbaca, jadi status rob belum bisa ditentukan.';

        if ($peringatan) {
            $teks .= ' BMKG sedang menerbitkan peringatan banjir pesisir: tetap waspada.';
        } elseif ($adaTinggi) {
            $teks .= ' Perkiraan astronomis menunjukkan pasang tinggi dalam 7 hari: tetap waspada.';
        }

        return [
            'status' => Level::TIDAK_DIKETAHUI,
            'label' => Level::LABEL_ROB[Level::TIDAK_DIKETAHUI],
            'ringkasan' => $teks,
            'mode' => 'astronomis',
            'keyakinan' => 'rendah',
            'diperbarui' => Waktu::iso($sekarang, $zona),
            'peringatan_bmkg_aktif' => (bool) $peringatan,
            'perkiraan_astronomis' => $hari,
            'puncak' => [],
            'tindakan' => self::tindakan($peringatan || $adaTinggi ? Level::WASPADA : Level::TIDAK_DIKETAHUI),
            'sumber' => [['nama' => 'Open-Meteo Marine', 'status' => 'tidak terbaca'], ['nama' => 'Perhitungan astronomi (Meeus)', 'status' => 'dihitung']],
            'catatan' => ['Tanpa data muka air, status tidak pernah dinyatakan aman.'],
        ];
    }

    /** @param  array<string, mixed>|null  $berikut */
    private static function ringkasan(string $status, ?array $berikut, string $mode): string
    {
        if ($berikut === null) {
            return 'Belum ada puncak pasang dalam data.';
        }

        $waktu = $berikut['label_waktu'];
        $sumber = $mode === 'terkalibrasi' ? 'dibanding ambang rob desa' : 'dibanding pasang 3 bulan terakhir';

        return match ($status) {
            Level::TIDAK_DIKETAHUI => "Status rob belum bisa ditentukan karena ambang belum tersedia. Puncak pasang berikutnya {$waktu}.",
            Level::AWAS => $mode === 'terkalibrasi'
                ? "AWAS rob. Puncak pasang {$waktu}, air diperkirakan menggenang lebih dari 30 cm di titik terendah ({$sumber})."
                : "AWAS rob. Puncak pasang {$waktu} sangat tinggi dibanding 3 bulan terakhir (lihat alasan di tiap puncak).",
            Level::SIAGA => $mode === 'terkalibrasi'
                ? "SIAGA rob. Puncak pasang {$waktu} diperkirakan menggenangi titik rendah ({$sumber})."
                : "SIAGA rob. Puncak pasang {$waktu} termasuk tertinggi 3 bulan terakhir; titik rendah berpotensi tergenang.",
            Level::WASPADA => "WASPADA rob. Pasang tinggi {$waktu} ({$sumber}). Pantau air di saluran dan pintu air.",
            default => "Aman dari rob dalam 3 hari ke depan. Puncak pasang berikutnya {$waktu}.",
        };
    }

    /** @return list<string> */
    private static function tindakan(string $status): array
    {
        return match ($status) {
            Level::AWAS => [
                'Ungsikan lansia, anak, dan warga sakit ke tempat lebih tinggi sebelum jam puncak.',
                'Matikan listrik dari meteran bila air mulai masuk rumah.',
                'Jangan berjalan di genangan berarus atau dekat saluran terbuka.',
                'Hubungi BPBD Kabupaten Tangerang atau perangkat desa bila butuh bantuan.',
            ],
            Level::SIAGA => [
                'Naikkan barang elektronik, dokumen, dan pakan ternak ke tempat tinggi.',
                'Tambatkan perahu lebih kuat dan jauhkan dari bibir pantai.',
                'Siapkan jalur keluar dan lampu senter sebelum jam puncak.',
            ],
            Level::WASPADA => [
                'Pantau air di saluran dan pintu air menjelang jam puncak pasang.',
                'Simpan dokumen penting di tas tahan air.',
            ],
            Level::TIDAK_DIKETAHUI => [
                'Pantau Info BMKG dan pengumuman desa sampai data kembali terbaca.',
            ],
            default => ['Tidak ada tindakan khusus. Tetap pantau pengumuman desa.'],
        };
    }
}
