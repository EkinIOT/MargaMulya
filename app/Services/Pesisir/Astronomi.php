<?php

namespace App\Services\Pesisir;

/**
 * Posisi Bulan dan Matahari untuk indikator pasang astronomis.
 *
 * Rumus: Jean Meeus, Astronomical Algorithms (2nd ed.), bab 25 (Matahari, presisi rendah) dan
 * bab 47 (Bulan, suku-suku utama tabel 47.A/47.B). Ketelitian suku yang dipakai: bujur Bulan
 * ~0,01°, jarak ~10 km, cukup untuk menentukan fase dan perigee hingga hitungan jam.
 *
 * Mengapa perlu tiga indikator (bukan hanya fase bulan):
 * - Pasang Teluk Jakarta bertipe campuran condong tunggal (Formzahl 2,68), jadi tinggi pasang lebih
 *   ditentukan deklinasi Bulan (pasang tropik) dan deklinasi Matahari (dekat titik balik, Juni dan
 *   Desember) daripada fase purnama/bulan baru yang dominan di pantai semidiurnal.
 * - Perigee (Bulan terdekat) memperbesar semua komponen pasang; BMKG memakai "Super New Moon"
 *   (bulan baru + perigee) sebagai pemicu peringatan rob.
 */
final class Astronomi
{
    private const JAM = 3600;

    /** Suku bujur dan jarak Bulan: [D, M, M', F, Σl (1e-6 derajat), Σr (1e-3 km)]. */
    private const SUKU_LR = [
        [0, 0, 1, 0, 6288774, -20905355], [2, 0, -1, 0, 1274027, -3699111], [2, 0, 0, 0, 658314, -2955968],
        [0, 0, 2, 0, 213618, -569925], [0, 1, 0, 0, -185116, 48888], [0, 0, 0, 2, -114332, -3149],
        [2, 0, -2, 0, 58793, 246158], [2, -1, -1, 0, 57066, -152138], [2, 0, 1, 0, 53322, -170733],
        [2, -1, 0, 0, 45758, -204586], [0, 1, -1, 0, -40923, -129620], [1, 0, 0, 0, -34720, 108743],
        [0, 1, 1, 0, -30383, 104755], [2, 0, 0, -2, 15327, 10321], [0, 0, 1, 2, -12528, 0],
        [0, 0, 1, -2, 10980, 79661], [4, 0, -1, 0, 10675, -34782], [0, 0, 3, 0, 10034, -23210],
        [4, 0, -2, 0, 8548, -21636], [2, 1, -1, 0, -7888, 24208], [2, 1, 0, 0, -6766, 30824],
        [1, 0, -1, 0, -5163, -8379], [1, 1, 0, 0, 4987, -16675], [2, -1, 1, 0, 4036, -12831],
        [2, 0, 2, 0, 3994, -10445], [4, 0, 0, 0, 3861, -11650], [2, 0, -3, 0, 3665, 14403],
        [0, 1, -2, 0, -2689, -7003], [2, 0, -1, 2, -2602, 0], [2, -1, -2, 0, 2390, 10056],
        [1, 0, 1, 0, -2348, 6322], [2, -2, 0, 0, 2236, -9884], [0, 1, 2, 0, -2120, 5751],
        [0, 2, 0, 0, -2069, 0], [2, -2, -1, 0, 2048, -4950], [2, 0, 1, -2, -1773, 4130],
        [2, 0, 0, 2, -1595, 0], [4, -1, -1, 0, 1215, -3958], [0, 0, 2, 2, -1110, 0],
        [3, 0, -1, 0, -892, 3258],
    ];

    /** Suku lintang Bulan: [D, M, M', F, Σb (1e-6 derajat)]. */
    private const SUKU_B = [
        [0, 0, 0, 1, 5128122], [0, 0, 1, 1, 280602], [0, 0, 1, -1, 277693], [2, 0, 0, -1, 173237],
        [2, 0, -1, 1, 55413], [2, 0, -1, -1, 46271], [2, 0, 0, 1, 32573], [0, 0, 2, 1, 17198],
        [2, 0, 1, -1, 9266], [0, 0, 2, -1, 8822], [2, -1, 0, -1, 8216], [2, 0, -2, -1, 4324],
        [2, 0, 1, 1, 4200], [2, 1, 0, -1, -3359], [2, -1, -1, 1, 2463], [2, -1, 0, 1, 2211],
        [2, -1, -1, -1, 2065], [0, 1, -1, -1, -1870], [4, 0, -1, -1, 1828], [0, 1, 0, 1, -1794],
    ];

    public static function abadJulian(int $unix): float
    {
        return (($unix / 86400 + 2440587.5) - 2451545.0) / 36525;
    }

    private static function normal(float $derajat): float
    {
        $d = fmod($derajat, 360);

        return $d < 0 ? $d + 360 : $d;
    }

    private static function kemiringanEkliptika(float $t): float
    {
        return 23.4392911 - 0.0130042 * $t;
    }

    /** @return array{bujur: float, deklinasi: float} */
    public static function matahari(int $unix): array
    {
        $t = self::abadJulian($unix);
        $l0 = 280.46646 + 36000.76983 * $t;
        $m = deg2rad(357.52911 + 35999.05029 * $t);
        $c = (1.914602 - 0.004817 * $t) * sin($m) + (0.019993 - 0.000101 * $t) * sin(2 * $m) + 0.000289 * sin(3 * $m);
        $bujur = self::normal($l0 + $c);
        $eps = deg2rad(self::kemiringanEkliptika($t));

        return [
            'bujur' => $bujur,
            'deklinasi' => rad2deg(asin(sin($eps) * sin(deg2rad($bujur)))),
        ];
    }

    /** Koreksi eksentrisitas orbit Bumi untuk suku yang memuat anomali Matahari M (Meeus 47.6). */
    private static function faktorE(int $km, float $e): float
    {
        return match (abs($km)) {
            1 => $e,
            2 => $e * $e,
            default => 1.0,
        };
    }

    /** @return array{bujur: float, lintang: float, jarak_km: float, deklinasi: float} */
    public static function bulan(int $unix): array
    {
        $t = self::abadJulian($unix);
        $lp = 218.3164477 + 481267.88123421 * $t;
        $d = 297.8501921 + 445267.1114034 * $t;
        $m = 357.5291092 + 35999.0502909 * $t;
        $mp = 134.9633964 + 477198.8675055 * $t;
        $f = 93.2720950 + 483202.0175233 * $t;
        $e = 1 - 0.002516 * $t - 0.0000074 * $t * $t;

        $sl = 0.0;
        $sr = 0.0;

        foreach (self::SUKU_LR as [$kd, $km, $kmp, $kf, $l, $r]) {
            $arg = deg2rad($kd * $d + $km * $m + $kmp * $mp + $kf * $f);
            $faktor = self::faktorE($km, $e);
            $sl += $l * $faktor * sin($arg);
            $sr += $r * $faktor * cos($arg);
        }

        $sb = 0.0;

        foreach (self::SUKU_B as [$kd, $km, $kmp, $kf, $b]) {
            $arg = deg2rad($kd * $d + $km * $m + $kmp * $mp + $kf * $f);
            $faktor = self::faktorE($km, $e);
            $sb += $b * $faktor * sin($arg);
        }

        // Suku tambahan A1, A2, A3 (pengaruh Venus, Jupiter, dan perataan Bumi).
        $a1 = deg2rad(119.75 + 131.849 * $t);
        $a2 = deg2rad(53.09 + 479264.290 * $t);
        $a3 = deg2rad(313.45 + 481266.484 * $t);
        $lpr = deg2rad($lp);
        $fr = deg2rad($f);
        $mpr = deg2rad($mp);
        $sl += 3958 * sin($a1) + 1962 * sin($lpr - $fr) + 318 * sin($a2);
        $sb += -2235 * sin($lpr) + 382 * sin($a3) + 175 * sin($a1 - $fr) + 175 * sin($a1 + $fr)
            + 127 * sin($lpr - $mpr) - 115 * sin($lpr + $mpr);

        $bujur = self::normal($lp + $sl / 1e6);
        $lintang = $sb / 1e6;
        $eps = deg2rad(self::kemiringanEkliptika($t));
        $deklinasi = asin(sin(deg2rad($lintang)) * cos($eps)
            + cos(deg2rad($lintang)) * sin($eps) * sin(deg2rad($bujur)));

        return [
            'bujur' => $bujur,
            'lintang' => $lintang,
            'jarak_km' => 385000.56 + $sr / 1000,
            'deklinasi' => rad2deg($deklinasi),
        ];
    }

    /** Elongasi Bulan terhadap Matahari (0 = bulan baru, 180 = purnama). */
    public static function elongasi(int $unix): float
    {
        return self::normal(self::bulan($unix)['bujur'] - self::matahari($unix)['bujur']);
    }

    public static function namaFase(float $elongasi): string
    {
        return match (true) {
            $elongasi < 22.5 || $elongasi >= 337.5 => 'Bulan baru',
            $elongasi < 67.5 => 'Sabit awal',
            $elongasi < 112.5 => 'Perbani awal',
            $elongasi < 157.5 => 'Cembung awal',
            $elongasi < 202.5 => 'Purnama',
            $elongasi < 247.5 => 'Cembung akhir',
            $elongasi < 292.5 => 'Perbani akhir',
            default => 'Sabit akhir',
        };
    }

    /**
     * Ringkasan kondisi astronomis di sekitar suatu waktu.
     *
     * @return array<string, mixed>
     */
    public static function ringkasan(int $unix): array
    {
        // Pindai per jam ±16 hari (lebih dari setengah bulan anomalistik dan sinodis).
        $mulai = $unix - 16 * 86400;
        $selesai = $unix + 16 * 86400;
        $deret = [];

        for ($ts = $mulai; $ts <= $selesai; $ts += self::JAM) {
            $b = self::bulan($ts);
            $deret[] = [$ts, $b['jarak_km'], $b['deklinasi'], self::normal($b['bujur'] - self::matahari($ts)['bujur'])];
        }

        $perigee = null;
        $syzygy = null;
        $deklinasiMaks = 0.0;

        for ($i = 1; $i < count($deret) - 1; $i++) {
            [$ts, $jarak, $dek, $elong] = $deret[$i];
            $deklinasiMaks = max($deklinasiMaks, abs($dek));

            if ($jarak < $deret[$i - 1][1] && $jarak <= $deret[$i + 1][1]
                && ($perigee === null || abs($ts - $unix) < abs($perigee[0] - $unix))) {
                $perigee = [$ts, $jarak];
            }

            // Bulan baru: elongasi melompat 360 -> 0. Purnama: melintasi 180.
            $sebelum = $deret[$i - 1][3];
            $baru = $sebelum > 300 && $elong < 60;
            $purnama = $sebelum < 180 && $elong >= 180;

            if ($baru || $purnama) {
                // Interpolasi linear titik lintas di antara dua jam.
                $fraksi = $baru ? (360 - $sebelum) / ((360 - $sebelum) + $elong) : (180 - $sebelum) / ($elong - $sebelum);
                $tsLintas = (int) round($ts - self::JAM + $fraksi * self::JAM);

                if ($syzygy === null || abs($tsLintas - $unix) < abs($syzygy[0] - $unix)) {
                    $syzygy = [$tsLintas, $baru ? 'Bulan baru' : 'Purnama'];
                }
            }
        }

        $kini = self::bulan($unix);
        $elongKini = self::elongasi($unix);
        $matahari = self::matahari($unix);
        $jamKeSyzygy = $syzygy ? ($syzygy[0] - $unix) / self::JAM : null;
        $jamKePerigee = $perigee ? ($perigee[0] - $unix) / self::JAM : null;

        // Pasang perbani-purnama (spring tide) tertinggal 1-2 hari setelah syzygy; jendela ±2 hari.
        $dekatSyzygy = $jamKeSyzygy !== null && abs($jamKeSyzygy) <= 48;
        $dekatPerigee = $jamKePerigee !== null && abs($jamKePerigee) <= 72;
        $super = $syzygy && $perigee && abs($syzygy[0] - $perigee[0]) <= 36 * self::JAM;
        // Pasang tropik: deklinasi Bulan dekat puncak bulan ini.
        $tropik = abs($kini['deklinasi']) >= $deklinasiMaks - 3.0;
        // Dekat titik balik Matahari (deklinasi > 20°: akhir Mei-Juli dan akhir Nov-Jan).
        $titikBalik = abs($matahari['deklinasi']) >= 20.0;

        return [
            'fase' => self::namaFase($elongKini),
            'elongasi' => round($elongKini, 1),
            'syzygy_terdekat' => $syzygy ? ['jenis' => $syzygy[1], 'unix' => $syzygy[0], 'jam_lagi' => round($jamKeSyzygy, 1)] : null,
            'perigee_terdekat' => $perigee ? ['unix' => $perigee[0], 'jarak_km' => round($perigee[1]), 'jam_lagi' => round($jamKePerigee, 1)] : null,
            'jarak_bulan_km' => round($kini['jarak_km']),
            'deklinasi_bulan' => round($kini['deklinasi'], 1),
            'deklinasi_bulan_maks' => round($deklinasiMaks, 1),
            'deklinasi_matahari' => round($matahari['deklinasi'], 1),
            'dekat_syzygy' => $dekatSyzygy,
            'dekat_perigee' => $dekatPerigee,
            'super' => $super && $dekatSyzygy,
            'pasang_tropik' => $tropik,
            'dekat_titik_balik' => $titikBalik,
        ];
    }

    /**
     * Skor pasang astronomis 0-3 dengan bobot sesuai tipe pasang surut.
     *
     * @param  array<string, mixed>  $r  hasil ringkasan()
     * @return array{skor: int, alasan: list<string>}
     */
    public static function skor(array $r, float $formzahl): array
    {
        $alasan = [];
        $skor = 0;
        $harian = $formzahl > 1.5; // campuran condong tunggal atau tunggal

        if ($r['super']) {
            $skor += 2;
            $alasan[] = "{$r['syzygy_terdekat']['jenis']} bertepatan dengan perigee (Bulan terdekat)";
        } else {
            if ($r['dekat_syzygy']) {
                $skor += $harian ? 0 : 1;
                $alasan[] = "dekat {$r['syzygy_terdekat']['jenis']}".($harian ? ' (pengaruh kecil pada pasang tipe harian)' : '');
            }

            if ($r['dekat_perigee']) {
                $skor += 1;
                $alasan[] = 'dekat perigee (Bulan terdekat ke Bumi)';
            }
        }

        if ($harian && $r['pasang_tropik']) {
            $skor += 1;
            $alasan[] = 'deklinasi Bulan dekat puncaknya (pasang tropik)';
        }

        if ($harian && $r['dekat_titik_balik']) {
            $skor += 1;
            $alasan[] = 'dekat titik balik Matahari (pasang harian sedang besar)';
        }

        return ['skor' => min(3, $skor), 'alasan' => $alasan];
    }
}
