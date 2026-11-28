<?php

namespace App\Services\Pesisir;

/**
 * Konversi satuan, arah mata angin, dan statistik kecil. Tanpa dependensi Laravel.
 */
final class Satuan
{
    public const KMH_KE_KNOT = 1 / 1.852;

    public const MS_KE_KNOT = 3600 / 1852;

    /** Delapan arah seperti di prakiraan BMKG. */
    private const ARAH = ['Utara', 'Timur Laut', 'Timur', 'Tenggara', 'Selatan', 'Barat Daya', 'Barat', 'Barat Laut'];

    public static function kmhKeKnot(?float $kmh): ?float
    {
        return $kmh === null ? null : $kmh * self::KMH_KE_KNOT;
    }

    public static function knotKeMs(float $knot): float
    {
        return $knot / self::MS_KE_KNOT;
    }

    /** Nama arah dari derajat (0 = utara, searah jarum jam). */
    public static function namaArah(?float $derajat): ?string
    {
        if ($derajat === null) {
            return null;
        }

        $indeks = (int) floor(fmod(fmod($derajat, 360) + 360 + 22.5, 360) / 45);

        return self::ARAH[$indeks % 8];
    }

    /** Selisih sudut terkecil antara dua arah (0-180 derajat). */
    public static function bedaArah(float $a, float $b): float
    {
        $d = fmod(abs($a - $b), 360);

        return $d > 180 ? 360 - $d : $d;
    }

    public static function haversineKm(float $lat1, float $lon1, float $lat2, float $lon2): float
    {
        $r = 6371.0088;
        $p1 = deg2rad($lat1);
        $p2 = deg2rad($lat2);
        $dp = $p2 - $p1;
        $dl = deg2rad($lon2 - $lon1);
        $a = sin($dp / 2) ** 2 + cos($p1) * cos($p2) * sin($dl / 2) ** 2;

        return 2 * $r * asin(min(1.0, sqrt($a)));
    }

    /** Arah awal lintasan lingkaran besar dari titik 1 ke titik 2 (derajat dari utara). */
    public static function arahKe(float $lat1, float $lon1, float $lat2, float $lon2): float
    {
        $p1 = deg2rad($lat1);
        $p2 = deg2rad($lat2);
        $dl = deg2rad($lon2 - $lon1);
        $y = sin($dl) * cos($p2);
        $x = cos($p1) * sin($p2) - sin($p1) * cos($p2) * cos($dl);

        return fmod(rad2deg(atan2($y, $x)) + 360, 360);
    }

    /**
     * Persentil dengan interpolasi linear (metode yang sama dengan numpy default).
     *
     * @param  array<int|string, float|null>  $nilai
     */
    public static function persentil(array $nilai, float $p): ?float
    {
        $nilai = array_values(array_filter($nilai, fn ($v) => $v !== null && is_finite((float) $v)));

        if ($nilai === []) {
            return null;
        }

        sort($nilai);
        $pos = ($p / 100) * (count($nilai) - 1);
        $bawah = (int) floor($pos);
        $atas = (int) ceil($pos);

        if ($bawah === $atas) {
            return (float) $nilai[$bawah];
        }

        return $nilai[$bawah] + ($nilai[$atas] - $nilai[$bawah]) * ($pos - $bawah);
    }

    /**
     * Peringkat persentil sebuah nilai di dalam sampel (0-100).
     *
     * @param  array<int|string, float|null>  $nilai
     */
    public static function peringkatPersentil(array $nilai, float $x): ?float
    {
        $nilai = array_values(array_filter($nilai, fn ($v) => $v !== null && is_finite((float) $v)));

        if ($nilai === []) {
            return null;
        }

        $kurang = count(array_filter($nilai, fn ($v) => $v < $x));
        $sama = count(array_filter($nilai, fn ($v) => $v == $x));

        return 100 * ($kurang + 0.5 * $sama) / count($nilai);
    }

    /** Angka gaya Indonesia: koma desimal. */
    public static function angka(?float $nilai, int $desimal = 1): string
    {
        if ($nilai === null) {
            return '-';
        }

        return number_format($nilai, $desimal, ',', '.');
    }
}
