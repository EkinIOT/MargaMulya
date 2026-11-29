<?php

namespace App\Support;

use App\Models\Pengaturan;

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

    /**
     * Isi awal kontak desa. Nomor, email, dan media sosial resmi menunggu Pemerintah Desa.
     * Dipakai seeder dan sebagai cadangan bila tabel pengaturan belum terisi.
     */
    public const KONTAK_AWAL = [
        'alamat' => 'Jl. Raya Tanjung Kait, Desa Marga Mulya, Kec. Mauk, Kabupaten Tangerang, Banten',
        'whatsapp' => null,
        'email' => null,
        'situs_resmi' => 'https://margamulya-mauk.desa.id',
        'instagram' => null,
        'facebook' => null,
        'youtube' => null,
    ];

    public const KATEGORI_BERITA = ['Lingkungan', 'UMKM', 'Wisata', 'Pemerintahan', 'Kegiatan Warga'];

    public const KATEGORI_AGENDA = ['Lingkungan', 'UMKM', 'Pelayanan', 'Kegiatan Warga', 'Rapat'];

    public const KATEGORI_GALERI = ['Lingkungan', 'Pesisir', 'UMKM', 'Kantor Desa'];

    public const KATEGORI_PRODUK = ['Pangan', 'Kerajinan', 'Lainnya'];

    public const KATEGORI_WISATA = ['Pantai', 'Mangrove', 'Kuliner', 'Budaya', 'Lainnya'];

    /**
     * Kategori titik di Peta Desa (kunci => label). Destinasi wisata tidak termasuk:
     * petanya membaca tabel destinasi_wisata, jadi tidak perlu diisi dua kali.
     */
    public const KATEGORI_TITIK_PETA = [
        'umkm' => 'UMKM dan usaha warga',
        'fasum' => 'Fasilitas umum',
        'pendidikan' => 'Pendidikan',
        'kesehatan' => 'Kesehatan',
        'keuangan' => 'ATM dan bank',
        'pasar' => 'Pasar dan toko',
        'tambatan' => 'Tambatan perahu',
        'evakuasi' => 'Titik kumpul dan evakuasi',
    ];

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

    /**
     * Kontak desa dalam bentuk yang dikirim ke halaman publik.
     *
     * @return array{address: string, whatsapp: string|null, email: string|null, officialWebsite: string|null, officialWebsiteLabel: string|null, socials: list<array{id: string, label: string, href: string|null}>}
     */
    public static function kontak(): array
    {
        $data = array_merge(self::KONTAK_AWAL, array_filter((array) Pengaturan::ambil('kontak', []), fn ($nilai) => $nilai !== ''));
        $situs = filled($data['situs_resmi'] ?? null) ? $data['situs_resmi'] : null;
        $host = $situs ? preg_replace('/^www\./', '', (string) parse_url($situs, PHP_URL_HOST)) : null;

        return [
            'address' => $data['alamat'],
            'whatsapp' => $data['whatsapp'] ?? null,
            'email' => $data['email'] ?? null,
            'officialWebsite' => $situs,
            'officialWebsiteLabel' => $host ?: $situs,
            'socials' => [
                ['id' => 'instagram', 'label' => 'Instagram', 'href' => $data['instagram'] ?? null],
                ['id' => 'facebook', 'label' => 'Facebook', 'href' => $data['facebook'] ?? null],
                ['id' => 'youtube', 'label' => 'YouTube', 'href' => $data['youtube'] ?? null],
            ],
        ];
    }
}
