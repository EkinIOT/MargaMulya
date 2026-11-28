<?php

namespace App\Services\Pesisir;

use DateTimeImmutable;
use DateTimeZone;

/**
 * Deret per jam dari respons Open-Meteo, dikunci dengan waktu unix.
 * Open-Meteo dengan `timezone=Asia/Jakarta` mengirim waktu lokal tanpa offset ("2026-11-29T07:00").
 */
final class DeretJam
{
    /** @param  array<int, array<string, float|int|null>>  $baris */
    private function __construct(public readonly array $baris) {}

    /**
     * Ambil satu lokasi dari respons (Open-Meteo mengembalikan daftar bila koordinatnya banyak).
     *
     * @param  array<mixed>  $json
     */
    public static function dariOpenMeteo(array $json, string $zonaWaktu, int $lokasi = 0, string $blok = 'hourly'): self
    {
        if (array_is_list($json)) {
            $json = $json[$lokasi] ?? [];
        }

        $data = $json[$blok] ?? [];
        $waktu = $data['time'] ?? [];
        $zona = new DateTimeZone($zonaWaktu);
        $baris = [];

        foreach ($waktu as $i => $teks) {
            $format = strlen((string) $teks) === 10 ? '!Y-m-d' : 'Y-m-d\TH:i';
            $dt = DateTimeImmutable::createFromFormat($format, (string) $teks, $zona);

            if ($dt === false) {
                continue;
            }

            $nilai = [];

            foreach ($data as $kunci => $deret) {
                if ($kunci === 'time' || ! is_array($deret)) {
                    continue;
                }

                $v = $deret[$i] ?? null;
                $nilai[$kunci] = is_numeric($v) ? (float) $v : null;
            }

            $baris[$dt->getTimestamp()] = $nilai;
        }

        ksort($baris);

        return new self($baris);
    }

    /** @param  array<int, array<string, float|int|null>>  $baris */
    public static function dariBaris(array $baris): self
    {
        ksort($baris);

        return new self($baris);
    }

    public function kosong(): bool
    {
        return $this->baris === [];
    }

    /** Nilai pada jam terdekat (paling jauh $toleransi detik). */
    public function nilai(int $unix, string $kunci, int $toleransi = 5400): ?float
    {
        $terbaik = null;
        $jarak = PHP_INT_MAX;

        foreach ($this->baris as $ts => $v) {
            $d = abs($ts - $unix);

            if ($d < $jarak && ($v[$kunci] ?? null) !== null) {
                $jarak = $d;
                $terbaik = $v[$kunci];
            }

            if ($ts > $unix + $toleransi) {
                break;
            }
        }

        return $jarak <= $toleransi ? $terbaik : null;
    }

    /**
     * Baris dalam rentang [mulai, selesai].
     *
     * @return array<int, array<string, float|int|null>>
     */
    public function rentang(int $mulai, int $selesai): array
    {
        return array_filter($this->baris, fn (int $ts) => $ts >= $mulai && $ts <= $selesai, ARRAY_FILTER_USE_KEY);
    }

    /** Jumlah sebuah variabel dalam rentang (mis. hujan). */
    public function jumlah(int $mulai, int $selesai, string $kunci): ?float
    {
        $nilai = array_filter(array_column($this->rentang($mulai, $selesai), $kunci), fn ($v) => $v !== null);

        return $nilai === [] ? null : array_sum($nilai);
    }

    /** Apakah deret punya setidaknya satu nilai bukan null untuk variabel ini. */
    public function punya(string $kunci): bool
    {
        foreach ($this->baris as $v) {
            if (($v[$kunci] ?? null) !== null) {
                return true;
            }
        }

        return false;
    }
}
