<?php

namespace App\Support;

/**
 * Pilihan tetap untuk konten desa. Daftar GAMBAR harus sama dengan kunci `images`
 * di resources/js/data/homepage.ts (dijaga oleh KontenDesaTest).
 */
class KontenDesa
{
    public const GAMBAR = [
        'heroMangrove',
        'potensiMangrove',
        'potensiTempurung',
        'potensiPerahu',
        'jejakPenanaman',
        'produkBatok',
        'produkKerupuk',
        'produkAnyaman',
        'kabarMangrove',
        'kabarPantai',
        'kabarUmkm',
        'kantorDesa',
    ];

    public const KATEGORI_BERITA = ['Lingkungan', 'UMKM', 'Wisata', 'Pemerintahan', 'Kegiatan Warga'];

    public const KATEGORI_AGENDA = ['Lingkungan', 'UMKM', 'Pelayanan', 'Kegiatan Warga', 'Rapat'];

    public const KATEGORI_GALERI = ['Lingkungan', 'Pesisir', 'UMKM', 'Kantor Desa'];

    /**
     * Pecah teks menjadi paragraf berdasarkan baris kosong.
     *
     * @return list<string>
     */
    public static function paragraf(string $teks): array
    {
        $bagian = preg_split('/\R{2,}/', trim($teks)) ?: [];

        return array_values(array_filter(array_map('trim', $bagian), fn (string $p) => $p !== ''));
    }

    /**
     * Ubah teks berbaris (satu entri per baris, kolom dipisah "|") menjadi daftar.
     * Baris kosong dilewati. Kolom yang tidak ada diisi null.
     *
     * @param  list<string>  $kolom
     * @return list<array<string, string|null>>
     */
    public static function barisKeDaftar(?string $teks, array $kolom): array
    {
        $hasil = [];

        foreach (preg_split('/\R/', (string) $teks) ?: [] as $baris) {
            $baris = trim($baris);

            if ($baris === '') {
                continue;
            }

            $bagian = array_map('trim', explode('|', $baris));
            $entri = [];

            foreach ($kolom as $i => $nama) {
                $entri[$nama] = ($bagian[$i] ?? '') !== '' ? $bagian[$i] : null;
            }

            $hasil[] = $entri;
        }

        return $hasil;
    }

    /**
     * Kebalikan barisKeDaftar, untuk mengisi kolom teks di formulir admin.
     *
     * @param  list<array<string, string|null>>  $daftar
     * @param  list<string>  $kolom
     */
    public static function daftarKeBaris(array $daftar, array $kolom): string
    {
        return collect($daftar)
            ->map(fn (array $entri) => rtrim(implode(' | ', array_map(fn (string $nama) => (string) ($entri[$nama] ?? ''), $kolom)), ' |'))
            ->implode("\n");
    }
}
