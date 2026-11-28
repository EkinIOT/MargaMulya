<?php

namespace App\Services\Pesisir;

/**
 * Tingkat status. Rob memakai istilah peringatan BMKG/BPBD (Waspada, Siaga, Awas);
 * melaut memakai Layak, Hati-hati, Tidak layak.
 * TIDAK_DIKETAHUI dipakai saat data utama gagal dibaca: tidak pernah dianggap aman.
 */
final class Level
{
    public const AMAN = 'aman';

    public const WASPADA = 'waspada';

    public const SIAGA = 'siaga';

    public const AWAS = 'awas';

    public const TIDAK_DIKETAHUI = 'tidak_diketahui';

    public const URUTAN_ROB = [self::AMAN => 0, self::WASPADA => 1, self::SIAGA => 2, self::AWAS => 3];

    public const LABEL_ROB = [
        self::AMAN => 'Aman',
        self::WASPADA => 'Waspada',
        self::SIAGA => 'Siaga',
        self::AWAS => 'Awas',
        self::TIDAK_DIKETAHUI => 'Tidak diketahui',
    ];

    public const LAYAK = 'layak';

    public const HATI_HATI = 'hati_hati';

    public const TIDAK_LAYAK = 'tidak_layak';

    public const LABEL_MELAUT = [
        self::LAYAK => 'LAYAK MELAUT',
        self::HATI_HATI => 'HATI-HATI',
        self::TIDAK_LAYAK => 'TIDAK LAYAK MELAUT',
        self::TIDAK_DIKETAHUI => 'BELUM BISA DINILAI',
    ];

    /** Status indikator melaut. */
    public const OK = 'ok';

    public const INFO = 'info';

    public const BAHAYA = 'bahaya';

    public const URUTAN_INDIKATOR = [self::OK => 0, self::INFO => 0, self::WASPADA => 1, self::BAHAYA => 2];

    public static function maksRob(string ...$level): string
    {
        $terbaik = self::AMAN;

        foreach ($level as $l) {
            if (($l !== self::TIDAK_DIKETAHUI) && self::URUTAN_ROB[$l] > self::URUTAN_ROB[$terbaik]) {
                $terbaik = $l;
            }
        }

        return $terbaik;
    }

    public static function naikRob(string $level, int $langkah = 1): string
    {
        $urutan = array_keys(self::URUTAN_ROB);
        $i = min(count($urutan) - 1, self::URUTAN_ROB[$level] + $langkah);

        return $urutan[$i];
    }
}
