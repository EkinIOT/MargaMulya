<?php

namespace App\Services\Pesisir;

use DateTimeImmutable;
use DateTimeZone;

/**
 * Pemahaman pesan nelayan berbahasa Indonesia sehari-hari, tanpa AI:
 * waktu berangkat, lama melaut, jenis/ukuran perahu, daerah tangkap, dan topik pertanyaan.
 * Sengaja aturan pasti supaya keputusan keselamatan tidak bergantung pada tebakan model bahasa.
 */
final class PemahamPesan
{
    private const BAGIAN_HARI = [
        'dini hari' => 2, 'tengah malam' => 0, 'subuh' => 4, 'pagi' => 5, 'siang' => 11, 'sore' => 15, 'malam' => 19,
    ];

    private const HARI = ['minggu' => 0, 'senin' => 1, 'selasa' => 2, 'rabu' => 3, 'kamis' => 4, 'jumat' => 5, "jum'at" => 5, 'sabtu' => 6];

    private const TOPIK = [
        'rob' => ['rob ', 'banjir', 'genangan', 'tergenang', 'air masuk'],
        'gempa' => ['gempa', 'tsunami'],
        'petir' => ['petir', 'badai', 'geledek', 'kilat', 'hujan'],
        'gelombang' => ['ombak', 'gelombang', 'alun'],
        'angin' => ['angin'],
        'arus' => ['arus'],
        'pasang' => ['pasang', 'surut', 'muara'],
        'melaut' => ['melaut', 'berlayar', 'cari ikan', 'nyari ikan', 'mancing', 'menjaring', 'jaring', 'layak', 'aman', 'berangkat', 'laut', 'perahu', 'kapal', 'nelayan'],
    ];

    /**
     * @param  array<string, array<string, mixed>>  $zona  config('pesisir.melaut.zona')
     * @return array<string, mixed>
     */
    public static function pahami(string $pesan, int $sekarang, array $zona, string $tz = 'Asia/Jakarta'): array
    {
        $t = ' '.preg_replace('/\s+/', ' ', mb_strtolower(trim($pesan))).' ';
        $t = str_replace(['?', '!', ','], ' ', $t);

        [$mulai, $disebut] = self::waktu($t, $sekarang, $tz);
        $durasi = self::durasi($t, $mulai);
        [$perahu, $gt, $panjang] = self::perahu($t);

        $topik = self::topik($t);
        $zonaDisebut = self::zona($t, $zona);

        // Menyebut daerah, perahu, atau jam tanpa kata kunci lain berarti bertanya soal melaut.
        if ($topik === 'lain' && ($zonaDisebut !== null || $perahu !== null || $durasi !== null || $disebut)) {
            $topik = 'melaut';
        }

        return [
            'topik' => $topik,
            'mulai' => $mulai,
            'mulai_disebut' => $disebut,
            'durasi_jam' => $durasi,
            'perahu' => $perahu,
            'gt' => $gt,
            'panjang_m' => $panjang,
            'zona' => $zonaDisebut,
            // 'islam' untuk assalamualaikum (dijawab waalaikumsalam), 'umum' untuk halo/selamat pagi.
            'salam' => preg_match('/\bass?alamu/u', $t) ? 'islam'
                : (preg_match('/\b(halo|hai|selamat (pagi|siang|sore|malam)|permisi)\b/u', $t) ? 'umum' : null),
        ];
    }

    private static function topik(string $t): string
    {
        foreach (self::TOPIK as $topik => $kata) {
            foreach ($kata as $k) {
                // Tanpa batas kata di belakang supaya "ombaknya", "anginnya" ikut cocok.
                if (preg_match('/\b'.preg_quote($k, '/').'/u', $t)) {
                    return $topik;
                }
            }
        }

        return 'lain';
    }

    /** @return array{0: int, 1: bool} */
    private static function waktu(string $t, int $sekarang, string $tz): array
    {
        $zona = new DateTimeZone($tz);
        $kini = (new DateTimeImmutable('@'.$sekarang))->setTimezone($zona);

        if (preg_match('/\b(sekarang|saat ini|sekarang juga|langsung)\b/u', $t)
            && ! preg_match('/\b(besok|lusa|jam|pukul)\b/u', $t)) {
            return [Waktu::awalJam($sekarang + 1800), true];
        }

        $tambahHari = 0;
        $hariDisebut = false;

        if (preg_match('/\blusa\b/u', $t)) {
            [$tambahHari, $hariDisebut] = [2, true];
        } elseif (preg_match('/\b(besok|esok)\b/u', $t)) {
            [$tambahHari, $hariDisebut] = [1, true];
        } elseif (preg_match('/\b(hari ini|malam ini|nanti)\b/u', $t)) {
            $hariDisebut = true;
        } else {
            foreach (self::HARI as $nama => $w) {
                if (preg_match('/\b(hari )?'.preg_quote($nama, '/').'\b/u', $t)) {
                    $tambahHari = ($w - (int) $kini->format('w') + 7) % 7;
                    $hariDisebut = true;
                    break;
                }
            }
        }

        $jam = null;
        $menit = 0;
        $bagian = null;

        foreach (self::BAGIAN_HARI as $nama => $j) {
            if (preg_match('/\b'.$nama.'\b/u', $t)) {
                $bagian = $nama;
                break;
            }
        }

        if (preg_match('/\b(?:jam|pukul|pkl\.?)\s*(\d{1,2})(?:[.:](\d{2}))?/u', $t, $m)) {
            $jam = (int) $m[1];
            $menit = isset($m[2]) ? (int) $m[2] : 0;

            if ($bagian !== null && $jam < 12) {
                if (in_array($bagian, ['sore', 'malam'], true) && $jam >= ($bagian === 'malam' ? 6 : 1)) {
                    $jam += 12;
                } elseif ($bagian === 'siang' && $jam <= 5) {
                    $jam += 12;
                }
            }
        } elseif ($bagian !== null) {
            $jam = self::BAGIAN_HARI[$bagian];
        }

        if ($jam === null && ! $hariDisebut) {
            return [Waktu::awalJam($sekarang + 1800), false];
        }

        if ($jam === null && $tambahHari === 0) {
            return [Waktu::awalJam($sekarang + 1800), true]; // "nanti", "hari ini"
        }

        $jam ??= 5; // "besok" tanpa jam: nelayan umumnya berangkat subuh
        $target = $kini->setTime(min(23, $jam), min(59, $menit))->modify("+{$tambahHari} day");

        if (! $hariDisebut && $target->getTimestamp() < $sekarang - 1800) {
            $target = $target->modify('+1 day');
        }

        return [Waktu::awalJam($target->getTimestamp()), true];
    }

    private static function durasi(string $t, int $mulai): ?int
    {
        if (preg_match('/\b(seharian|sehari penuh|semalaman)\b/u', $t)) {
            return 12;
        }

        if (preg_match('/\bsebentar\b/u', $t)) {
            return 3;
        }

        // "8 jam", tetapi bukan "jam 8".
        if (preg_match('/(?<!jam )(?<!pukul )\b(\d{1,2})\s*jam\b/u', $t, $m) && (int) $m[1] > 0) {
            return min(48, (int) $m[1]);
        }

        if (preg_match('/\b(?:pulang|balik|sampai|hingga)\s*(?:jam|pukul)?\s*(\d{1,2})(?:[.:]\d{2})?\s*(pagi|siang|sore|malam)?/u', $t, $m)) {
            $jam = (int) $m[1];
            $bagian = $m[2] ?? '';

            if (in_array($bagian, ['sore', 'malam'], true) && $jam < 12) {
                $jam += 12;
            }

            $mulaiJam = (int) Waktu::dt($mulai)->format('G');
            $selisih = ($jam - $mulaiJam + 24) % 24;

            return $selisih > 0 ? $selisih : null;
        }

        return null;
    }

    /** @return array{0: string|null, 1: float|null, 2: float|null} */
    private static function perahu(string $t): array
    {
        $gt = null;
        $panjang = null;
        $jenis = null;

        if (preg_match('/(\d+(?:[.,]\d+)?)\s*(?:gt|gros ton)\b/u', $t, $m)) {
            $gt = (float) str_replace(',', '.', $m[1]);
            $jenis = $gt < 5 ? 'perahu' : ($gt <= 10 ? 'kapal_kecil' : 'kapal_sedang');
        }

        if (preg_match('/(?:panjang(?:nya)?\s*)?(\d+(?:[.,]\d+)?)\s*(?:m|meter)\b/u', $t, $m)) {
            $nilai = (float) str_replace(',', '.', $m[1]);

            if ($nilai >= 3 && $nilai <= 40) {
                $panjang = $nilai;
            }
        }

        if ($jenis === null && preg_match('/\b(perahu|sampan|jukung|motor tempel|compreng|eretan)\b/u', $t)) {
            $jenis = 'perahu';
        }

        return [$jenis, $gt, $panjang];
    }

    /** @param  array<string, array<string, mixed>>  $zona */
    private static function zona(string $t, array $zona): ?string
    {
        $calon = [];

        foreach ($zona as $kunci => $z) {
            foreach ($z['alias'] ?? [] as $alias) {
                if (preg_match('/\b'.preg_quote($alias, '/').'\b/u', $t)) {
                    $calon[$kunci] = max($calon[$kunci] ?? 0, mb_strlen($alias));
                }
            }
        }

        if ($calon === []) {
            return null;
        }

        arsort($calon);

        return array_key_first($calon);
    }
}
