<?php

namespace App\Services\Pesisir;

/**
 * Status rob per zona untuk peta: Aman, Hati-hati, Bahaya, atau Belum dinilai.
 *
 * Membandingkan muka air total prakiraan (AnalisisRob, per puncak pasang) dengan ambang genangan
 * zona itu sendiri. Aturannya sama dengan ambang terkalibrasi desa di AnalisisRob:
 *
 * - Bahaya: muka air total sudah sampai ambang zona.
 * - Hati-hati: kurang dari pita_waspada_m di bawah ambang, atau peluang melewati ambang (dengan
 *   ketidakpastian sigma yang sama) mencapai peluang_waspada.
 * - Aman: selain itu. Namun bila status desa pada puncak itu bukan Aman (peringatan BMKG, hujan,
 *   debit sungai, statistik), zona Aman dinaikkan ke Hati-hati: indikator lain tidak boleh diredam.
 * - Belum dinilai: zona belum punya ambang. Tidak pernah dianggap Aman.
 */
final class PenilaiZonaRob
{
    public const AMAN = 'aman';

    public const HATI_HATI = 'hati_hati';

    public const BAHAYA = 'bahaya';

    public const BELUM = 'belum_dinilai';

    public const LABEL = [
        self::AMAN => 'Aman',
        self::HATI_HATI => 'Hati-hati',
        self::BAHAYA => 'Bahaya',
        self::BELUM => 'Belum dinilai',
    ];

    /**
     * @param  float|null  $ambang  muka air total (m) saat zona mulai tergenang
     * @param  float  $twl  muka air total prakiraan pada puncak pasang (m)
     * @param  string  $levelDesa  Level::* desa pada puncak yang sama
     * @return array{status: string, selisih_cm: int|null, peluang: float|null, alasan: string}
     */
    public static function nilai(?float $ambang, float $twl, float $sigma, float $pita, float $peluangWaspada, string $levelDesa): array
    {
        if ($ambang === null) {
            return ['status' => self::BELUM, 'selisih_cm' => null, 'peluang' => null,
                'alasan' => 'Ambang genangan zona ini belum diisi, jadi belum bisa dinilai.'];
        }

        $selisih = $twl - $ambang;
        $peluang = Harmoni::peluangLewat($twl, $ambang, $sigma);
        $cm = (int) round($selisih * 100);

        if ($twl >= $ambang) {
            $status = self::BAHAYA;
            $alasan = sprintf('Muka air total %s m, %s cm di atas ambang zona (%s m).', Satuan::angka($twl, 2), abs($cm), Satuan::angka($ambang, 2));
        } elseif ($twl >= $ambang - $pita || $peluang >= $peluangWaspada) {
            $status = self::HATI_HATI;
            $alasan = sprintf('Muka air total %s m, hanya %s cm di bawah ambang zona (%s m); peluang melewati %s%%.',
                Satuan::angka($twl, 2), abs($cm), Satuan::angka($ambang, 2), Satuan::angka($peluang * 100, 0));
        } else {
            $status = self::AMAN;
            $alasan = sprintf('Muka air total %s m, %s cm di bawah ambang zona (%s m).', Satuan::angka($twl, 2), abs($cm), Satuan::angka($ambang, 2));
        }

        if ($status === self::AMAN && $levelDesa !== Level::AMAN) {
            $status = self::HATI_HATI;
            $alasan .= ' Status desa pada waktu ini '.mb_strtolower(Level::LABEL_ROB[$levelDesa] ?? $levelDesa).', jadi zona tetap diberi tanda hati-hati.';
        }

        return ['status' => $status, 'selisih_cm' => $cm, 'peluang' => round($peluang, 2), 'alasan' => $alasan];
    }
}
