<?php

namespace App\Support;

use App\Models\TitikPeta;
use Illuminate\Support\Facades\Schema;
use Throwable;

/**
 * Titik awal Peta Desa. Bila sudah ada titik terbit, dipakai rata-rata lokasinya supaya peta
 * tidak terbuka di laut karena perkiraan pusat desa di config meleset. Bila belum, pakai config.
 */
class PusatPeta
{
    /**
     * @return array{0: float, 1: float}
     */
    public static function hitung(): array
    {
        try {
            if (Schema::hasTable('titik_peta')) {
                $rata = TitikPeta::query()
                    ->where('diterbitkan', true)
                    ->selectRaw('AVG(lintang) as lat, AVG(bujur) as lon, COUNT(*) as n')
                    ->first();

                if ($rata !== null && (int) $rata->n > 0) {
                    return [round((float) $rata->lat, 6), round((float) $rata->lon, 6)];
                }
            }
        } catch (Throwable) {
            // Basis data belum siap: pakai config.
        }

        return [(float) config('pesisir.desa.lat'), (float) config('pesisir.desa.lon')];
    }
}
