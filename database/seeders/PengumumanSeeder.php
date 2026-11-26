<?php

namespace Database\Seeders;

use App\Models\Pengumuman;
use Illuminate\Database\Seeder;

class PengumumanSeeder extends Seeder
{
    /**
     * Pengumuman contoh. Semuanya bertanda Data Contoh sampai Pemerintah Desa
     * menggantinya dengan isi resmi lewat /admin.
     */
    public function run(): void
    {
        $contoh = [
            [
                'judul' => 'Imbauan waspada rob saat pasang tinggi',
                'isi' => 'Warga di sekitar pesisir diimbau memantau peringatan dari BMKG, mengamankan barang berharga di tempat yang lebih tinggi, dan melapor ke perangkat desa bila air mulai masuk ke permukiman.',
                'tanggal' => '2026-11-24',
                'penting' => true,
                'popup' => true,
            ],
            [
                'judul' => 'Pendaftaran nasabah Bank Sampah dibuka per RT',
                'isi' => 'Warga yang ingin menabung sampah dapat mendaftar ke petugas Bank Sampah di titik kumpul RT masing-masing. Setiap nasabah mendapat kode untuk mengecek saldo.',
                'tanggal' => '2026-11-20',
            ],
            [
                'judul' => 'Jam pelayanan administrasi kantor desa',
                'isi' => 'Pelayanan administrasi kependudukan dilayani di kantor desa pada hari kerja. Bawa dokumen asli dan fotokopi sesuai keperluan.',
                'tanggal' => '2026-11-17',
            ],
        ];

        foreach ($contoh as $data) {
            Pengumuman::updateOrCreate(
                ['judul' => $data['judul']],
                $data + ['penting' => false, 'popup' => false, 'diterbitkan' => true, 'data_contoh' => true],
            );
        }
    }
}
