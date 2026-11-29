<?php

namespace App\Services\Pesisir;

/**
 * Analisis harmonik pasang surut dengan kuadrat terkecil, cara yang dipakai lembaga hidrografi
 * (NOAA CO-OPS, UKHO, paket UTide/T_TIDE): muka air dimodelkan sebagai
 *   h(t) = Z0 + Σ A_k · cos(V_k(t) − g_k)
 * dengan V_k argumen astronomis setimbang (Doodson) dan A_k, g_k dicari dari data.
 *
 * Dipakai untuk:
 * - memisahkan pasang astronomis dari bagian non-pasang (angin, tekanan, anomali muka laut);
 * - meramal pasang 30 hari ke depan (melewati batas 7 hari model laut);
 * - menghitung Formzahl lokal dari data, bukan dari literatur saja.
 *
 * Dengan 92 hari data, K1-P1 dan S2-K2 tidak bisa dipisahkan (kriteria Rayleigh butuh ±183 hari),
 * jadi P1 dan K2 DIINFERENSI dengan rasio setimbang (P1/K1 = 0,331; K2/S2 = 0,272; fase sama).
 * Faktor nodal (siklus 18,6 tahun) dianggap tetap selama beberapa bulan dan ikut terserap ke A_k.
 */
final class Harmoni
{
    /**
     * Konstituen yang dicari. Koefisien Doodson [T, s, h, p, tambahan derajat]; 'inferensi' => [nama, rasio, koefisien].
     */
    private const KONSTITUEN = [
        'M2' => [2, -2, 2, 0, 0],
        'S2' => [2, 0, 0, 0, 0, 'inferensi' => ['K2', 0.272, [2, 0, 2, 0, 0]]],
        'N2' => [2, -3, 2, 1, 0],
        'K1' => [1, 0, 1, 0, 90, 'inferensi' => ['P1', 0.331, [1, 0, -1, 0, -90]]],
        'O1' => [1, -2, 1, 0, -90],
        'Q1' => [1, -3, 1, 1, -90],
        'M4' => [4, -4, 4, 0, 0],
        'MS4' => [4, -2, 2, 0, 0],
    ];

    /** @param  array<string, array{amplitudo: float, fase: float}>  $konstanta */
    private function __construct(
        public readonly float $rataRata,
        public readonly array $konstanta,
        public readonly float $rmsSisa,
        public readonly int $jumlahData,
    ) {}

    /**
     * Argumen astronomis (derajat) untuk koefisien Doodson pada waktu unix (UT).
     *
     * @param  array<int, int|float>  $k
     */
    private static function argumen(array $k, int $unix): float
    {
        $d = $unix / 86400 - 10957.5; // hari sejak J2000.0 (2000-01-01 12:00 UT)
        $jam = fmod($unix / 3600, 24);
        $t = 15 * $jam + 180;                      // sudut jam Matahari rata-rata
        $s = 218.3164 + 13.17639648 * $d;          // bujur rata-rata Bulan
        $h = 280.4661 + 0.98564736 * $d;           // bujur rata-rata Matahari
        $p = 83.3532 + 0.11140353 * $d;            // bujur perigee Bulan

        return $k[0] * $t + $k[1] * $s + $k[2] * $h + $k[3] * $p + $k[4];
    }

    /**
     * Basis cos/sin satu konstituen (sudah termasuk konstituen inferensinya).
     *
     * @param  array<int|string, mixed>  $def
     * @return array{0: float, 1: float}
     */
    private static function basis(array $def, int $unix): array
    {
        /** @var array<int, float|int> $doodson */
        $doodson = array_filter($def, 'is_int', ARRAY_FILTER_USE_KEY);
        $v = deg2rad(self::argumen($doodson, $unix));
        $c = cos($v);
        $sn = sin($v);

        if (isset($def['inferensi'])) {
            [, $rasio, $kInf] = $def['inferensi'];
            $vi = deg2rad(self::argumen($kInf, $unix));
            $c += $rasio * cos($vi);
            $sn += $rasio * sin($vi);
        }

        return [$c, $sn];
    }

    /**
     * @param  array<int, float|null>  $deret  muka air per waktu unix
     */
    public static function analisis(array $deret): ?self
    {
        $deret = array_filter($deret, fn ($v) => $v !== null && is_finite($v));

        // Minimal 15 hari agar M2-S2 dan K1-O1 terpisah.
        if (count($deret) < 15 * 24) {
            return null;
        }

        $nama = array_keys(self::KONSTITUEN);
        $n = 1 + 2 * count($nama);
        $ata = array_fill(0, $n, array_fill(0, $n, 0.0));
        $aty = array_fill(0, $n, 0.0);

        foreach ($deret as $ts => $y) {
            $baris = [1.0];

            foreach (self::KONSTITUEN as $def) {
                [$c, $s] = self::basis($def, (int) $ts);
                $baris[] = $c;
                $baris[] = $s;
            }

            for ($i = 0; $i < $n; $i++) {
                $aty[$i] += $baris[$i] * $y;

                for ($j = $i; $j < $n; $j++) {
                    $ata[$i][$j] += $baris[$i] * $baris[$j];
                }
            }
        }

        for ($i = 0; $i < $n; $i++) {
            for ($j = 0; $j < $i; $j++) {
                $ata[$i][$j] = $ata[$j][$i];
            }
        }

        $x = self::selesaikan($ata, $aty);

        if ($x === null) {
            return null;
        }

        $konstanta = [];

        foreach ($nama as $i => $k) {
            $a = $x[1 + 2 * $i];
            $b = $x[2 + 2 * $i];
            $konstanta[$k] = ['amplitudo' => sqrt($a * $a + $b * $b), 'fase' => fmod(rad2deg(atan2($b, $a)) + 360, 360)];
        }

        $hasil = new self($x[0], $konstanta, 0.0, count($deret));
        $kuadrat = 0.0;

        foreach ($deret as $ts => $y) {
            $kuadrat += ($y - $hasil->ramal((int) $ts)) ** 2;
        }

        return new self($x[0], $konstanta, sqrt($kuadrat / count($deret)), count($deret));
    }

    /** Ramalan pasang astronomis pada waktu unix. */
    public function ramal(int $unix): float
    {
        $h = $this->rataRata;

        foreach (self::KONSTITUEN as $k => $def) {
            [$c, $s] = self::basis($def, $unix);
            $a = $this->konstanta[$k]['amplitudo'];
            $g = deg2rad($this->konstanta[$k]['fase']);
            $h += $a * cos($g) * $c + $a * sin($g) * $s;
        }

        return $h;
    }

    /** Formzahl F = (K1 + O1) / (M2 + S2), dengan P1 dan K2 inferensi tidak ikut dihitung. */
    public function formzahl(): ?float
    {
        $semi = $this->konstanta['M2']['amplitudo'] + $this->konstanta['S2']['amplitudo'];

        return $semi > 0 ? ($this->konstanta['K1']['amplitudo'] + $this->konstanta['O1']['amplitudo']) / $semi : null;
    }

    public static function tipe(float $f): string
    {
        return match (true) {
            $f <= 0.25 => 'harian ganda (semidiurnal)',
            $f <= 1.5 => 'campuran condong harian ganda',
            $f <= 3.0 => 'campuran condong harian tunggal',
            default => 'harian tunggal (diurnal)',
        };
    }

    /**
     * Eliminasi Gauss dengan pivot parsial.
     *
     * @param  array<int, array<int, float>>  $a
     * @param  array<int, float>  $b
     * @return array<int, float>|null
     */
    private static function selesaikan(array $a, array $b): ?array
    {
        $n = count($b);

        for ($k = 0; $k < $n; $k++) {
            $pivot = $k;

            for ($i = $k + 1; $i < $n; $i++) {
                if (abs($a[$i][$k]) > abs($a[$pivot][$k])) {
                    $pivot = $i;
                }
            }

            if (abs($a[$pivot][$k]) < 1e-12) {
                return null;
            }

            [$a[$k], $a[$pivot]] = [$a[$pivot], $a[$k]];
            [$b[$k], $b[$pivot]] = [$b[$pivot], $b[$k]];

            for ($i = $k + 1; $i < $n; $i++) {
                $f = $a[$i][$k] / $a[$k][$k];

                for ($j = $k; $j < $n; $j++) {
                    $a[$i][$j] -= $f * $a[$k][$j];
                }

                $b[$i] -= $f * $b[$k];
            }
        }

        $x = array_fill(0, $n, 0.0);

        for ($i = $n - 1; $i >= 0; $i--) {
            $s = $b[$i];

            for ($j = $i + 1; $j < $n; $j++) {
                $s -= $a[$i][$j] * $x[$j];
            }

            $x[$i] = $s / $a[$i][$i];
        }

        return $x;
    }

    /** Fungsi distribusi kumulatif normal baku (Abramowitz & Stegun 7.1.26, galat < 1,5e-7). */
    public static function phi(float $z): float
    {
        $t = 1 / (1 + 0.3275911 * abs($z) / M_SQRT2);
        $erf = 1 - (((((1.061405429 * $t - 1.453152027) * $t) + 1.421413741) * $t - 0.284496736) * $t + 0.254829592) * $t
            * exp(-$z * $z / 2);

        return $z >= 0 ? 0.5 * (1 + $erf) : 0.5 * (1 - $erf);
    }

    /** Peluang nilai sebenarnya melewati ambang bila prakiraan berdistribusi normal N(nilai, σ). */
    public static function peluangLewat(float $nilai, float $ambang, float $sigma): float
    {
        return $sigma <= 0 ? ($nilai >= $ambang ? 1.0 : 0.0) : 1 - self::phi(($ambang - $nilai) / $sigma);
    }
}
