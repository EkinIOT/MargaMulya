<?php

namespace App\Services\Pesisir;

/**
 * Rumus fisik gelombang dan muka air. Semua dalam SI (meter, detik) kecuali disebut lain.
 */
final class Fisika
{
    public const G = 9.81;

    private const RHO_UDARA = 1.225;

    private const RHO_AIR_LAUT = 1025.0;

    /** Panjang gelombang laut dalam L0 = gT²/2π. */
    public static function panjangLautDalam(float $periode): float
    {
        return self::G * $periode * $periode / (2 * M_PI);
    }

    /**
     * Panjang gelombang di kedalaman h, pendekatan eksplisit Fenton & McKee (1990):
     * L = L0 · tanh((2πh/L0)^(3/4))^(2/3). Galat < 1,7% dibanding persamaan dispersi linear.
     */
    public static function panjangGelombang(float $periode, float $kedalaman): float
    {
        $l0 = self::panjangLautDalam($periode);

        if ($kedalaman <= 0) {
            return $l0;
        }

        return $l0 * tanh((2 * M_PI * $kedalaman / $l0) ** 0.75) ** (2 / 3);
    }

    /** Kecuraman gelombang Hs/L. Di perairan dangkal gelombang lebih pendek sehingga lebih curam. */
    public static function kecuraman(float $tinggi, float $periode, float $kedalaman): ?float
    {
        if ($periode <= 0) {
            return null;
        }

        return $tinggi / self::panjangGelombang($periode, $kedalaman);
    }

    /**
     * Tinggi gelombang individual maksimum yang wajar dalam ±1000 gelombang (sebaran Rayleigh):
     * Hmax ≈ 1,86 Hs. Dipakai untuk pesan keselamatan, bukan untuk keputusan.
     */
    public static function tinggiMaksimum(float $hs): float
    {
        return 1.86 * $hs;
    }

    /**
     * Wave setup di garis pantai, Stockdon dkk. (2006, Coastal Engineering 53:573-588).
     * Pantai disipatif (bilangan Iribarren ξ < 0,3, khas pantai lumpur landai Tangerang):
     *   setup = 0,016 √(H0·L0)
     * Pantai lain: setup = 0,35 β √(H0·L0).
     *
     * @return array{setup_m: float, iribarren: float}
     */
    public static function waveSetup(float $hs, float $periode, float $kemiringan): array
    {
        if ($hs <= 0 || $periode <= 0) {
            return ['setup_m' => 0.0, 'iribarren' => 0.0];
        }

        $l0 = self::panjangLautDalam($periode);
        $akar = sqrt($hs * $l0);
        $iribarren = $kemiringan / sqrt($hs / $l0);
        $setup = $iribarren < 0.3 ? 0.016 * $akar : 0.35 * $kemiringan * $akar;

        return ['setup_m' => $setup, 'iribarren' => $iribarren];
    }

    /**
     * Wind setup keadaan tunak di perairan dangkal: Δη = τ·F / (ρw·g·h), τ = ρa·Cd·U²·cos θ,
     * θ = sudut angin terhadap arah tegak lurus pantai (hanya komponen yang menuju darat).
     * Koefisien seret Wu (1982): Cd = (0,8 + 0,065 U)·10⁻³.
     *
     * @param  float  $anginMs  kecepatan angin 10 m (m/s)
     * @param  float  $arahDari  arah datang angin (derajat)
     * @param  float  $hadapPantai  arah hadap pantai ke laut (derajat)
     */
    public static function windSetup(float $anginMs, float $arahDari, float $hadapPantai, float $fetchM, float $kedalaman): float
    {
        $cos = cos(deg2rad(Satuan::bedaArah($arahDari, $hadapPantai)));

        if ($cos <= 0 || $anginMs <= 0 || $kedalaman <= 0) {
            return 0.0;
        }

        $cd = (0.8 + 0.065 * $anginMs) * 1e-3;
        $tau = self::RHO_UDARA * $cd * $anginMs * $anginMs * $cos;

        return $tau * $fetchM / (self::RHO_AIR_LAUT * self::G * $kedalaman);
    }
}
