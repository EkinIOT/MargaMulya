<?php

namespace App\Support;

use App\Models\Pengaturan;

/**
 * Isi halaman Transparansi APBDes. Disimpan di tabel pengaturan (kunci `apbdes`)
 * dan diedit admin lewat /admin/apbdes. Selama belum disimpan, yang tampil adalah
 * angka contoh di bawah, lengkap dengan lencana Data Contoh.
 *
 * Struktur mengikuti APBDes menurut Permendagri 20/2018: pendapatan, belanja per
 * bidang, dan pembiayaan. Angka contoh bukan anggaran Desa Marga Mulya.
 */
class Apbdes
{
    public const KUNCI = 'apbdes';

    /** Judul dan keterangan tiap kelompok tetap, hanya baris dan angkanya yang diedit. */
    public const KELOMPOK = [
        'pendapatan' => ['title' => 'Pendapatan', 'description' => 'Uang yang diterima desa'],
        'belanja' => ['title' => 'Belanja', 'description' => 'Uang yang dipakai desa, per bidang'],
        'pembiayaan' => ['title' => 'Pembiayaan', 'description' => 'Penerimaan dikurangi pengeluaran pembiayaan'],
    ];

    /**
     * @return array<string, mixed>
     */
    public static function awal(): array
    {
        return [
            'tahun' => 2026,
            'per' => '31 Oktober 2026',
            'contoh' => true,
            'pendapatan' => [
                ['label' => 'Pendapatan Asli Desa', 'anggaran' => 120000000, 'realisasi' => 84000000],
                ['label' => 'Dana Desa', 'anggaran' => 1050000000, 'realisasi' => 735000000],
                ['label' => 'Alokasi Dana Desa', 'anggaran' => 620000000, 'realisasi' => 465000000],
                ['label' => 'Bagi Hasil Pajak dan Retribusi', 'anggaran' => 60000000, 'realisasi' => 15000000],
                ['label' => 'Bantuan Keuangan Provinsi', 'anggaran' => 300000000, 'realisasi' => 0],
                ['label' => 'Bantuan Keuangan Kabupaten', 'anggaran' => 150000000, 'realisasi' => 100000000],
            ],
            'belanja' => [
                ['label' => 'Penyelenggaraan Pemerintahan Desa', 'anggaran' => 900000000, 'realisasi' => 765000000],
                ['label' => 'Pelaksanaan Pembangunan Desa', 'anggaran' => 950000000, 'realisasi' => 420000000],
                ['label' => 'Pembinaan Kemasyarakatan', 'anggaran' => 180000000, 'realisasi' => 126000000],
                ['label' => 'Pemberdayaan Masyarakat', 'anggaran' => 220000000, 'realisasi' => 88000000],
                ['label' => 'Penanggulangan Bencana, Darurat, dan Mendesak', 'anggaran' => 100000000, 'realisasi' => 25000000],
            ],
            'pembiayaan' => [
                ['label' => 'Penerimaan: sisa anggaran tahun lalu', 'anggaran' => 80000000, 'realisasi' => 80000000, 'jenis' => 'penerimaan'],
                ['label' => 'Pengeluaran: penyertaan modal BUMDes', 'anggaran' => 30000000, 'realisasi' => 0, 'jenis' => 'pengeluaran'],
            ],
        ];
    }

    /**
     * Data tersimpan, atau angka contoh bila belum pernah disimpan.
     *
     * @return array<string, mixed>
     */
    public static function data(): array
    {
        $tersimpan = Pengaturan::ambil(self::KUNCI);

        return is_array($tersimpan) && isset($tersimpan['pendapatan'], $tersimpan['belanja'], $tersimpan['pembiayaan'])
            ? array_merge(self::awal(), $tersimpan)
            : self::awal();
    }

    /**
     * Bentuk yang dibaca halaman publik.
     *
     * @return array{year: int, asOf: string, isSample: bool, groups: array<int, array<string, mixed>>}
     */
    public static function publik(): array
    {
        $data = self::data();

        $grup = [];

        foreach (self::KELOMPOK as $id => $keterangan) {
            $grup[] = [
                'id' => $id,
                'title' => $keterangan['title'],
                'description' => $keterangan['description'],
                'lines' => collect($data[$id])->map(function (array $baris) use ($id) {
                    $isi = [
                        'label' => (string) $baris['label'],
                        'anggaran' => (int) $baris['anggaran'],
                        'realisasi' => (int) $baris['realisasi'],
                    ];

                    if ($id === 'pembiayaan' && ($baris['jenis'] ?? 'penerimaan') === 'pengeluaran') {
                        $isi['sign'] = -1;
                    }

                    return $isi;
                })->values()->all(),
            ];
        }

        return [
            'year' => (int) $data['tahun'],
            'asOf' => (string) $data['per'],
            'isSample' => (bool) $data['contoh'],
            'groups' => $grup,
        ];
    }
}
