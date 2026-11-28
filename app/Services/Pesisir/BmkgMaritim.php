<?php

namespace App\Services\Pesisir;

use DateTimeImmutable;
use DateTimeZone;

/**
 * Pembaca prakiraan cuaca maritim BMKG per wilayah perairan (Perairan Utara Tangerang, P.I.01).
 *
 * Format JSON publik BMKG belum terdokumentasi resmi, jadi pembaca ini toleran: ia mencari
 * kolom yang lazim dipakai (wave_cat, wave_desc, wind_speed_min/max, valid_from/to, warning_desc)
 * dan, bila tidak ada, kategori gelombang dari teks. Bila tidak ada yang terbaca, hasilnya null
 * dan penilaian tetap berjalan dengan sumber lain (BMKG menjadi pendapat kedua, bukan syarat).
 */
final class BmkgMaritim
{
    /** Kategori tinggi gelombang signifikan BMKG (meter). */
    public const KATEGORI = [
        'tenang' => [0.1, 0.5],
        'rendah' => [0.5, 1.25],
        'sedang' => [1.25, 2.5],
        'tinggi' => [2.5, 4.0],
        'sangat tinggi' => [4.0, 6.0],
        'ekstrem' => [6.0, 9.0],
        'sangat ekstrem' => [9.0, 14.0],
    ];

    private static function kategori(string $teks): ?string
    {
        $t = mb_strtolower($teks);

        foreach (['sangat ekstrem', 'sangat tinggi', 'ekstrem', 'tinggi', 'sedang', 'rendah', 'tenang'] as $k) {
            if (str_contains($t, $k)) {
                return $k;
            }
        }

        return null;
    }

    /** @return array{0: float|null, 1: float|null} */
    private static function rentangAngka(mixed $teks): array
    {
        preg_match_all('/\d+(?:[.,]\d+)?/', (string) $teks, $m);
        $angka = array_map(fn ($s) => (float) str_replace(',', '.', $s), $m[0]);

        return match (count($angka)) {
            0 => [null, null],
            1 => [$angka[0], $angka[0]],
            default => [min($angka[0], $angka[1]), max($angka[0], $angka[1])],
        };
    }

    private static function waktu(mixed $teks, string $zonaWaktu): ?int
    {
        if (! is_string($teks) || trim($teks) === '') {
            return null;
        }

        $dt = date_create_immutable($teks, new DateTimeZone($zonaWaktu));

        return $dt instanceof DateTimeImmutable ? $dt->getTimestamp() : null;
    }

    /**
     * @param  array<mixed>  $json
     * @return list<array<string, mixed>>|null
     */
    public static function urai(array $json, string $zonaWaktu): ?array
    {
        $daftar = $json['data'] ?? $json;

        if (! is_array($daftar)) {
            return null;
        }

        if (! array_is_list($daftar)) {
            $daftar = [$daftar];
        }

        $hasil = [];

        foreach ($daftar as $item) {
            if (! is_array($item)) {
                continue;
            }

            $teksGelombang = (string) ($item['wave_desc'] ?? $item['gelombang'] ?? '');
            $kat = self::kategori((string) ($item['wave_cat'] ?? $item['kategori_gelombang'] ?? $teksGelombang));
            [$gMin, $gMaks] = self::rentangAngka($teksGelombang);

            if ($gMaks === null && $kat !== null) {
                [$gMin, $gMaks] = self::KATEGORI[$kat];
            }

            $aMin = is_numeric($item['wind_speed_min'] ?? null) ? (float) $item['wind_speed_min'] : null;
            $aMaks = is_numeric($item['wind_speed_max'] ?? null) ? (float) $item['wind_speed_max'] : null;

            if ($aMaks === null && isset($item['wind_speed'])) {
                [$aMin, $aMaks] = self::rentangAngka($item['wind_speed']);
            }

            if ($kat === null && $gMaks === null && $aMaks === null) {
                continue;
            }

            $hasil[] = [
                'mulai' => self::waktu($item['valid_from'] ?? null, $zonaWaktu),
                'selesai' => self::waktu($item['valid_to'] ?? null, $zonaWaktu),
                'keterangan_waktu' => (string) ($item['time_desc'] ?? ''),
                'cuaca' => (string) ($item['weather'] ?? $item['weather_desc'] ?? ''),
                'kategori' => $kat,
                'gelombang_min_m' => $gMin,
                'gelombang_maks_m' => $gMaks,
                'angin_min_kn' => $aMin,
                'angin_maks_kn' => $aMaks,
                'arah_angin' => (string) ($item['wind_from'] ?? ''),
                'peringatan' => trim((string) ($item['warning_desc'] ?? '')),
            ];
        }

        return $hasil === [] ? null : $hasil;
    }

    /**
     * Nilai periode BMKG yang tumpang tindih dengan jendela melaut.
     *
     * @param  list<array<string, mixed>>|null  $periode
     * @return array{status: string, pesan: string, nilai: array<string, mixed>|null}
     */
    public static function nilai(?array $periode, int $mulai, int $selesai, float $anginBahaya, float $gelombangBahaya, float $gelombangWaspada, float $anginWaspada): array
    {
        if ($periode === null) {
            return ['status' => Level::INFO, 'pesan' => 'Prakiraan maritim BMKG tidak terbaca; penilaian memakai model Open-Meteo.', 'nilai' => null];
        }

        $cocok = array_values(array_filter($periode, function (array $p) use ($mulai, $selesai) {
            if ($p['mulai'] === null || $p['selesai'] === null) {
                return true;
            }

            return $p['mulai'] <= $selesai && $p['selesai'] >= $mulai;
        }));

        if ($cocok === []) {
            return ['status' => Level::INFO, 'pesan' => 'Prakiraan maritim BMKG belum mencakup jam melaut ini.', 'nilai' => null];
        }

        $gMaks = max(array_map(fn ($p) => $p['gelombang_maks_m'] ?? 0, $cocok));
        $aMaks = max(array_map(fn ($p) => $p['angin_maks_kn'] ?? 0, $cocok));
        $peringatan = array_values(array_filter(array_map(fn ($p) => $p['peringatan'], $cocok)));
        $kat = $cocok[0]['kategori'];
        $ringkas = sprintf('gelombang hingga %s m%s, angin hingga %s knot',
            Satuan::angka($gMaks, 2), $kat ? " ({$kat})" : '', Satuan::angka($aMaks, 0));
        $nilai = ['gelombang_maks_m' => $gMaks, 'angin_maks_kn' => $aMaks, 'kategori' => $kat, 'peringatan' => $peringatan];

        if ($gMaks > $gelombangBahaya || $aMaks > $anginBahaya) {
            return ['status' => Level::BAHAYA, 'pesan' => "BMKG Perairan Utara Tangerang: {$ringkas}, melewati batas aman BMKG untuk perahu ini.", 'nilai' => $nilai];
        }

        if ($gMaks > $gelombangWaspada || $aMaks >= $anginWaspada || $peringatan !== []) {
            $tambahan = $peringatan !== [] ? ' Peringatan: '.implode('; ', $peringatan) : '';

            return ['status' => Level::WASPADA, 'pesan' => "BMKG Perairan Utara Tangerang: {$ringkas}.{$tambahan}", 'nilai' => $nilai];
        }

        return ['status' => Level::OK, 'pesan' => "BMKG Perairan Utara Tangerang: {$ringkas}.", 'nilai' => $nilai];
    }
}
