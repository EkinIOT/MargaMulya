<?php

namespace App\Services\Pesisir;

use DateTimeImmutable;
use DateTimeZone;

/** Format waktu Indonesia (WIB) tanpa bergantung pada locale server. */
final class Waktu
{
    private const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

    private const BULAN = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    public static function dt(int $unix, string $zona = 'Asia/Jakarta'): DateTimeImmutable
    {
        return (new DateTimeImmutable('@'.$unix))->setTimezone(new DateTimeZone($zona));
    }

    public static function iso(int $unix, string $zona = 'Asia/Jakarta'): string
    {
        return self::dt($unix, $zona)->format(DATE_ATOM);
    }

    /** "Senin 30 Nov, 06.00 WIB" */
    public static function label(int $unix, string $zona = 'Asia/Jakarta'): string
    {
        $d = self::dt($unix, $zona);

        return sprintf('%s %d %s, %s WIB', self::HARI[(int) $d->format('w')], (int) $d->format('j'),
            self::BULAN[(int) $d->format('n')], $d->format('H.i'));
    }

    /** "06.00" */
    public static function jam(int $unix, string $zona = 'Asia/Jakarta'): string
    {
        return self::dt($unix, $zona)->format('H.i');
    }

    /** Kunci hari lokal "2026-11-30". */
    public static function hari(int $unix, string $zona = 'Asia/Jakarta'): string
    {
        return self::dt($unix, $zona)->format('Y-m-d');
    }

    public static function awalJam(int $unix): int
    {
        return intdiv($unix, 3600) * 3600;
    }
}
