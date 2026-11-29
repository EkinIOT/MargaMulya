<?php

namespace Tests\Feature;

use App\Models\Aspirasi;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicPagesTest extends TestCase
{
    use RefreshDatabase;

    public function test_semua_halaman_publik_dapat_dibuka(): void
    {
        foreach (['home', 'desa.profil', 'desa.informasi', 'desa.umkm', 'desa.wisata', 'desa.transparansi', 'desa.galeri', 'desa.pesisir', 'desa.peta', 'desa.kontak'] as $name) {
            $this->get(route($name))->assertOk();
        }
    }

    public function test_tab_informasi_dapat_dibuka(): void
    {
        foreach (['berita', 'pengumuman', 'agenda', 'data'] as $tab) {
            $this->get('/informasi-desa?tab='.$tab)->assertOk();
        }
    }

    public function test_alamat_kegiatan_lama_dialihkan(): void
    {
        $this->get('/kegiatan')->assertRedirect('/informasi-desa');
    }

    public function test_aspirasi_valid_tersimpan(): void
    {
        $this->post(route('aspirasi.store'), [
            'nama' => 'Warga',
            'kategori' => 'Usulan untuk desa',
            'pesan' => 'Mohon tambah tempat sampah di dekat pantai.',
        ])->assertRedirect();

        $this->assertDatabaseHas('aspirasi', ['nama' => 'Warga', 'status' => 'baru']);
    }

    public function test_aspirasi_tidak_valid_ditolak(): void
    {
        $this->post(route('aspirasi.store'), ['kategori' => 'Tidak ada', 'pesan' => 'pendek'])
            ->assertSessionHasErrors(['kategori', 'pesan']);

        $this->assertSame(0, Aspirasi::count());
    }

    public function test_kolom_jebakan_bot_tidak_disimpan(): void
    {
        $this->post(route('aspirasi.store'), [
            'kategori' => 'Pertanyaan',
            'pesan' => 'Pesan dari bot yang mengisi kolom jebakan.',
            'website' => 'https://spam.example',
        ])->assertRedirect();

        $this->assertSame(0, Aspirasi::count());
    }
}
