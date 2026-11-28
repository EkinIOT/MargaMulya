<?php

namespace App\Services\Pesisir;

/**
 * Menyusun jawaban chatbot dari hasil penilaian (tanpa AI), serta memeriksa jawaban AI
 * supaya tidak mengubah keputusan atau menambah angka yang tidak ada di data.
 */
final class PenyusunJawaban
{
    private const URUTAN_TOPIK = [
        'angin' => ['angin', 'hembusan', 'ensembel'],
        'gelombang' => ['gelombang', 'kecuraman', 'silang', 'ombak_lebar', 'buritan'],
        'petir' => ['petir', 'hujan', 'jarak_pandang'],
        'arus' => ['arus'],
        'pasang' => ['muara'],
        'gempa' => ['gempa'],
    ];

    /**
     * Fakta ringkas untuk AI dan untuk respons API.
     *
     * @param  array<string, mixed>  $paham
     * @param  array<string, mixed>|null  $melaut
     * @param  array<string, mixed>|null  $rob
     * @param  list<string>  $asumsi
     * @return array<string, mixed>
     */
    public static function fakta(array $paham, ?array $melaut, ?array $rob, array $asumsi): array
    {
        $f = ['topik' => $paham['topik'], 'asumsi' => $asumsi];

        if ($melaut) {
            $f['keputusan'] = $melaut['label'];
            $f['perahu'] = $melaut['perahu']['nama'];
            $f['daerah'] = $melaut['zona']['nama'];
            $f['waktu_melaut'] = $melaut['jendela']['label'];
            $f['ringkasan'] = $melaut['ringkasan'];
            $f['indikator'] = array_values(array_map(
                fn ($i) => ['nama' => $i['nama'], 'status' => $i['status'], 'pesan' => $i['pesan'].(isset($i['jam']) ? " (jam {$i['jam']})" : '')],
                array_filter($melaut['indikator'], fn ($i) => $i['status'] !== Level::OK || in_array($i['kunci'], ['angin', 'gelombang'], true)),
            ));
            $f['data_kurang'] = $melaut['data_kurang'] ?? [];
        }

        if ($rob) {
            $f['rob'] = ['status' => $rob['label'], 'ringkasan' => $rob['ringkasan'], 'tindakan' => array_slice($rob['tindakan'], 0, 2)];
        }

        return $f;
    }

    /**
     * @param  array<string, mixed>  $paham
     * @param  array<string, mixed>|null  $melaut
     * @param  array<string, mixed>|null  $rob
     * @param  list<string>  $asumsi
     */
    public static function templat(array $paham, ?array $melaut, ?array $rob, array $asumsi): string
    {
        $baris = [];

        if ($paham['salam'] === 'islam') {
            $baris[] = 'Waalaikumsalam, Pak/Bu.';
        } elseif ($paham['salam'] === 'umum') {
            $baris[] = 'Halo, Pak/Bu.';
        }

        if ($paham['topik'] === 'lain' && ! $melaut && ! $rob) {
            $baris[] = 'Saya asisten cuaca laut Desa Marga Mulya. Tanyakan misalnya: "Besok subuh aman melaut ke Pulau Laki, perahu 3 GT?" atau "Ada rob tiga hari ini?"';

            return implode(' ', $baris);
        }

        if ($paham['topik'] === 'rob' && $rob) {
            $baris[] = $rob['ringkasan'];

            if (! empty($rob['tindakan'][0])) {
                $baris[] = $rob['tindakan'][0];
            }

            return implode(' ', $baris);
        }

        if ($melaut) {
            $baris[] = sprintf('%s untuk %s di %s, %s.', $melaut['label'], self::awalKecil($melaut['perahu']['nama']),
                self::awalKecil($melaut['zona']['nama']), $melaut['jendela']['label']);

            $indikator = $melaut['indikator'];
            $penting = array_values(array_filter($indikator, fn ($i) => $i['status'] === Level::BAHAYA));

            if ($penting === []) {
                $penting = array_values(array_filter($indikator, fn ($i) => $i['status'] === Level::WASPADA));
            }

            // Indikator sesuai topik pertanyaan didahulukan.
            $kunciTopik = self::URUTAN_TOPIK[$paham['topik']] ?? [];
            $topik = array_values(array_filter($indikator, fn ($i) => in_array($i['kunci'], $kunciTopik, true)));
            $pilih = [];

            foreach (array_merge($topik, $penting) as $i) {
                $pilih[$i['kunci']] ??= $i;
            }

            if ($pilih === []) {
                foreach ($indikator as $i) {
                    if (in_array($i['kunci'], ['angin', 'gelombang'], true)) {
                        $pilih[$i['kunci']] = $i;
                    }
                }
            }

            foreach (array_slice(array_values($pilih), 0, 3) as $i) {
                $baris[] = $i['pesan'].(isset($i['jam']) && $i['status'] !== Level::OK ? " Terburuk sekitar jam {$i['jam']}." : '');
            }

            $saran = $melaut['saran'] ?? [];

            if (! empty($saran['pulang_sebelum_label'])) {
                $baris[] = "Kondisi memburuk mulai {$saran['pulang_sebelum_label']}, usahakan sudah di darat sebelum itu.";
            }

            if (! empty($saran['berangkat_tenang_label'])) {
                $baris[] = "Waktu berangkat yang lebih tenang: {$saran['berangkat_tenang_label']}.";
            } elseif (! empty($saran['berangkat_tanpa_bahaya_label'])) {
                $baris[] = "Paling cepat aman berangkat {$saran['berangkat_tanpa_bahaya_label']}, tetap hati-hati.";
            } elseif (! empty($saran['tidak_ada_jendela_48_jam'])) {
                $baris[] = 'Belum ada waktu aman dalam 2 hari ke depan.';
            }

            if (! empty($melaut['data_kurang'])) {
                $baris[] = 'Catatan: '.implode(', ', $melaut['data_kurang']).'.';
            }
        }

        if ($rob && in_array($rob['status'], [Level::SIAGA, Level::AWAS], true)) {
            $baris[] = 'Info rob desa: '.$rob['ringkasan'];
        }

        if ($asumsi !== []) {
            $baris[] = '('.implode(' ', $asumsi).')';
        }

        $baris[] = 'Keputusan akhir tetap pada nakhoda; cek juga Info BMKG.';

        return implode(' ', $baris);
    }

    /**
     * Jawaban AI hanya diterima bila memuat label keputusan yang sama dan semua angkanya ada di fakta.
     *
     * @param  array<string, mixed>  $fakta
     */
    public static function jawabanAiAman(string $jawaban, array $fakta, string $templat): bool
    {
        $jawaban = trim($jawaban);

        if ($jawaban === '' || mb_strlen($jawaban) > 1200) {
            return false;
        }

        $kecil = mb_strtolower($jawaban);

        if (isset($fakta['keputusan'])) {
            $label = mb_strtolower($fakta['keputusan']);

            if (! str_contains($kecil, $label)) {
                return false;
            }

            // "LAYAK MELAUT" juga muncul di dalam "TIDAK LAYAK MELAUT": pastikan tidak tertukar.
            if ($label === 'layak melaut' && str_contains($kecil, 'tidak layak')) {
                return false;
            }
        }

        $angkaSah = self::angka(json_encode($fakta, JSON_UNESCAPED_UNICODE).' '.$templat);

        foreach (self::angka($jawaban) as $a) {
            if (! in_array($a, $angkaSah, true)) {
                return false;
            }
        }

        return true;
    }

    /** "Perahu motor tempel" -> "perahu motor tempel", tanpa mengubah singkatan seperti GT. */
    private static function awalKecil(string $teks): string
    {
        return mb_strtolower(mb_substr($teks, 0, 1)).mb_substr($teks, 1);
    }

    /** @return list<string> */
    private static function angka(string $teks): array
    {
        preg_match_all('/\d+(?:[.,]\d+)?/', $teks, $m);

        return array_values(array_unique(array_map(function (string $s) {
            $n = (float) str_replace(',', '.', $s);

            return rtrim(rtrim(number_format($n, 2, '.', ''), '0'), '.');
        }, $m[0])));
    }
}
