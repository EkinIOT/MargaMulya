<?php

namespace App\Services\Pesisir;

use DateTimeImmutable;

/**
 * Pembacaan gempa terbaru BMKG (autogempa.json). Diterjemahkan dari backend/bmkg.py SEMPAT.
 * Atribusi wajib: "Sumber: BMKG". Situs ini tidak menggantikan peringatan resmi.
 */
final class Gempa
{
    private static function angka(mixed $teks): ?float
    {
        if ($teks === null) {
            return null;
        }

        $s = preg_replace('/[^0-9.\-]/', '', str_replace(',', '.', (string) $teks));

        return is_numeric($s) ? (float) $s : null;
    }

    /**
     * @param  array<mixed>  $doc
     * @return array<string, mixed>|null
     */
    public static function urai(array $doc): ?array
    {
        $g = $doc['Infogempa']['gempa'] ?? null;

        if (! is_array($g)) {
            return null;
        }

        $lat = $lon = null;
        $koordinat = (string) ($g['Coordinates'] ?? '');

        if (str_contains($koordinat, ',')) {
            [$a, $b] = explode(',', $koordinat, 2);
            [$lat, $lon] = [self::angka($a), self::angka($b)];
        }

        if ($lat === null) {
            $lat = self::angka($g['Lintang'] ?? null);

            if ($lat !== null && str_contains(strtoupper((string) ($g['Lintang'] ?? '')), 'LS')) {
                $lat = -abs($lat);
            }

            $lon = self::angka($g['Bujur'] ?? null);
        }

        $potensi = (string) ($g['Potensi'] ?? '');
        $kecil = mb_strtolower($potensi);
        $waktu = null;

        if (! empty($g['DateTime'])) {
            $dt = date_create_immutable((string) $g['DateTime']);
            $waktu = $dt instanceof DateTimeImmutable ? $dt->getTimestamp() : null;
        }

        return [
            'waktu_unix' => $waktu,
            'waktu_lokal' => trim(($g['Tanggal'] ?? '').' '.($g['Jam'] ?? '')),
            'magnitudo' => self::angka($g['Magnitude'] ?? null),
            'kedalaman_km' => self::angka($g['Kedalaman'] ?? null),
            'lat' => $lat,
            'lon' => $lon,
            'wilayah' => (string) ($g['Wilayah'] ?? ''),
            'potensi' => $potensi,
            'dirasakan' => (string) ($g['Dirasakan'] ?? ''),
            'tsunami' => str_contains($kecil, 'tsunami') && ! str_contains($kecil, 'tidak'),
        ];
    }

    /**
     * Penilaian gempa terhadap lokasi dan waktu.
     *
     * @param  array<string, mixed>|null  $gempa
     * @return array{status: string, pesan: string, jarak_km: float|null}
     */
    public static function nilai(?array $gempa, float $lat, float $lon, int $sekarang, float $radiusTsunamiKm, float $radiusInfoKm, float $umurJam): array
    {
        if ($gempa === null || $gempa['lat'] === null || $gempa['lon'] === null) {
            return ['status' => Level::INFO, 'pesan' => 'Data gempa BMKG tidak terbaca.', 'jarak_km' => null];
        }

        $jarak = Satuan::haversineKm($lat, $lon, (float) $gempa['lat'], (float) $gempa['lon']);
        $umur = $gempa['waktu_unix'] ? ($sekarang - $gempa['waktu_unix']) / 3600 : null;
        $baru = $umur === null || $umur <= $umurJam;
        $ringkas = sprintf('M%s %s, %s km dari desa (Sumber: BMKG)',
            Satuan::angka($gempa['magnitudo']), $gempa['wilayah'], Satuan::angka($jarak, 0));

        if ($gempa['tsunami'] && $baru && $jarak <= $radiusTsunamiKm) {
            return ['status' => Level::BAHAYA, 'pesan' => "Gempa berpotensi tsunami: {$ringkas}. Jangan melaut, jauhi pantai, ikuti arahan BPBD.", 'jarak_km' => $jarak];
        }

        if ($baru && $jarak <= $radiusInfoKm) {
            return ['status' => Level::INFO, 'pesan' => "Gempa terbaru {$ringkas}; {$gempa['potensi']}.", 'jarak_km' => $jarak];
        }

        return ['status' => Level::OK, 'pesan' => 'Tidak ada gempa berpotensi tsunami terbaru di sekitar perairan.', 'jarak_km' => $jarak];
    }
}
