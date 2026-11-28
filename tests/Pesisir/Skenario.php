<?php

namespace Tests\Pesisir;

use App\Services\Pesisir\DeretJam;
use DateTimeImmutable;
use DateTimeZone;

/**
 * Pembuat data uji berlabel untuk fitur pesisir (dipakai unit test dan tools/validasi_pesisir.php).
 * Bentuk datanya sama dengan hasil DeretJam::dariOpenMeteo, jadi penganalisis diuji apa adanya.
 */
final class Skenario
{
    /** Minggu 29 Nov 2026 21.00 UTC = Senin 30 Nov 04.00 WIB (jam berangkat subuh). */
    public const SEKARANG = 1795986000;

    /** @return array<string, mixed> */
    public static function config(): array
    {
        return require __DIR__.'/../../config/pesisir.php';
    }

    /**
     * Cuaca per jam: $ubah(jamKe, baris) boleh mengubah baris.
     */
    public static function cuaca(?callable $ubah = null, int $jam = 72): DeretJam
    {
        $baris = [];

        for ($h = -24; $h <= $jam; $h++) {
            $ts = self::SEKARANG + $h * 3600;
            $v = [
                'wind_speed_10m' => 6.0, 'wind_gusts_10m' => 9.0, 'wind_direction_10m' => 90.0,
                'precipitation' => 0.0, 'weather_code' => 1.0, 'visibility' => 20000.0, 'cape' => 300.0,
                'is_day' => ($h >= 2 && $h < 14) ? 1.0 : 0.0,
            ];
            $baris[$ts] = $ubah ? $ubah($h, $v) : $v;
        }

        return DeretJam::dariBaris($baris);
    }

    public static function laut(?callable $ubah = null, int $jam = 72): DeretJam
    {
        $baris = [];

        for ($h = -24; $h <= $jam; $h++) {
            $ts = self::SEKARANG + $h * 3600;
            $v = [
                'wave_height' => 0.4, 'wave_period' => 5.0, 'wave_direction' => 30.0,
                'wind_wave_height' => 0.3, 'wind_wave_direction' => 60.0,
                'swell_wave_height' => 0.2, 'swell_wave_direction' => 40.0, 'swell_wave_period' => 7.0,
                'ocean_current_velocity' => 1.0, 'ocean_current_direction' => 90.0,
                'sea_level_height_msl' => 0.4 * sin(2 * M_PI * $h / 24.84),
            ];
            $baris[$ts] = $ubah ? $ubah($h, $v) : $v;
        }

        return DeretJam::dariBaris($baris);
    }

    /** Ensembel 51 anggota; $peluang = bagian anggota dengan angin $kuat knot. */
    public static function ensembel(float $peluang, float $kuat = 20.0, float $tenang = 7.0, int $jam = 72): DeretJam
    {
        $baris = [];
        $jumlahKuat = (int) round($peluang * 51);

        for ($h = -1; $h <= $jam; $h++) {
            $v = [];

            for ($m = 0; $m < 51; $m++) {
                $kunci = $m === 0 ? 'wind_speed_10m' : sprintf('wind_speed_10m_member%02d', $m);
                $v[$kunci] = $m < $jumlahKuat ? $kuat : $tenang;
            }

            $baris[self::SEKARANG + $h * 3600] = $v;
        }

        return DeretJam::dariBaris($baris);
    }

    /** Model gelombang pembanding dengan tinggi tetap per model. */
    public static function modelLain(array $tinggiPerModel, int $jam = 72): DeretJam
    {
        $baris = [];

        for ($h = -24; $h <= $jam; $h++) {
            $v = [];

            foreach ($tinggiPerModel as $model => $hs) {
                $v["wave_height_{$model}"] = $hs;
            }

            $baris[self::SEKARANG + $h * 3600] = $v;
        }

        return DeretJam::dariBaris($baris);
    }

    /**
     * Muka air 92 hari ke belakang + 7 hari ke depan. Pasang campuran condong tunggal
     * (K1+O1 dominan, M2 kecil) dengan modulasi 13,66 hari; $tambahan(jamKe) menambah anomali.
     */
    public static function mukaAir(?callable $tambahan = null, float $hs = 0.5): DeretJam
    {
        $baris = [];

        for ($h = -92 * 24; $h <= 7 * 24; $h++) {
            $t = $h;
            $sl = 0.30 * sin(2 * M_PI * $t / 23.93) + 0.20 * sin(2 * M_PI * $t / 25.82) + 0.10 * sin(2 * M_PI * $t / 12.42);
            $baris[self::SEKARANG + $h * 3600] = [
                'sea_level_height_msl' => $sl + ($tambahan ? $tambahan($h) : 0.0),
                'wave_height' => $hs, 'wave_period' => 4.5,
            ];
        }

        return DeretJam::dariBaris($baris);
    }

    /** Hujan dan angin di darat untuk analisis rob. */
    public static function cuacaRob(?callable $hujan = null): DeretJam
    {
        $baris = [];

        for ($h = -24; $h <= 7 * 24; $h++) {
            $baris[self::SEKARANG + $h * 3600] = [
                'precipitation' => $hujan ? $hujan($h) : 0.0, 'wind_speed_10m' => 4.0, 'wind_direction_10m' => 0.0,
            ];
        }

        return DeretJam::dariBaris($baris);
    }

    /**
     * Ubah deret menjadi respons berbentuk Open-Meteo (waktu lokal WIB tanpa offset).
     *
     * @return array<string, mixed>
     */
    public static function keOpenMeteo(DeretJam $d, string $blok = 'hourly'): array
    {
        $data = ['time' => []];
        $kolom = [];

        foreach ($d->baris as $v) {
            $kolom += array_fill_keys(array_keys($v), true);
        }

        foreach ($d->baris as $ts => $v) {
            $data['time'][] = (new DateTimeImmutable('@'.$ts))->setTimezone(new DateTimeZone('Asia/Jakarta'))
                ->format($blok === 'daily' ? 'Y-m-d' : 'Y-m-d\TH:i');

            foreach (array_keys($kolom) as $k) {
                $data[$k][] = $v[$k] ?? null;
            }
        }

        return ['latitude' => -5.98, 'longitude' => 106.52, 'timezone' => 'Asia/Jakarta', $blok => $data];
    }

    /** Jam (relatif SEKARANG) puncak muka air model tertinggi dalam 72 jam ke depan. */
    public static function jamPuncakTertinggi(DeretJam $laut): int
    {
        $terbaik = [0, -INF];

        foreach ($laut->rentang(self::SEKARANG, self::SEKARANG + 72 * 3600) as $ts => $v) {
            if ($v['sea_level_height_msl'] > $terbaik[1]) {
                $terbaik = [intdiv($ts - self::SEKARANG, 3600), $v['sea_level_height_msl']];
            }
        }

        return $terbaik[0];
    }
}
