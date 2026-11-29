<?php

namespace Tests\Feature;

use App\Models\DestinasiWisata;
use App\Models\TitikPeta;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PetaWisataTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['is_admin' => true]);
    }

    /** @return array<string, mixed> */
    private function titik(array $ubah = []): array
    {
        return array_merge([
            'nama' => 'Balai Desa',
            'kategori' => 'fasum',
            'keterangan' => '',
            'alamat' => '',
            'lintang' => '-6,0301',
            'bujur' => '106.5202',
            'jam' => '',
            'urutan' => 1,
            'diterbitkan' => '1',
            'data_contoh' => '1',
        ], $ubah);
    }

    public function test_halaman_wisata_memuat_titik_fasilitas_untuk_peta(): void
    {
        TitikPeta::create(['nama' => 'ATM A', 'kategori' => 'keuangan', 'lintang' => '-6.03', 'bujur' => '106.52', 'diterbitkan' => true]);
        TitikPeta::create(['nama' => 'Disembunyikan', 'kategori' => 'fasum', 'lintang' => '-6.03', 'bujur' => '106.52', 'diterbitkan' => false]);
        TitikPeta::create(['nama' => 'Kategori lama', 'kategori' => 'evakuasi', 'lintang' => '-6.03', 'bujur' => '106.52', 'diterbitkan' => true]);
        DestinasiWisata::create(['nama' => 'Dengan titik', 'kategori' => 'Pantai', 'ringkasan' => 'r', 'deskripsi' => 'd', 'gambar' => 'kabarPantai', 'lintang' => '-6.0', 'bujur' => '106.5', 'diterbitkan' => true]);

        $this->get('/wisata')
            ->assertOk()
            ->assertInertia(fn (Assert $p) => $p
                ->component('desa/wisata')
                ->has('destinasi', 1)
                ->has('titikPeta', 1)
                ->where('titikPeta.0.name', 'ATM A')
                ->where('titikPeta.0.category', 'keuangan')
                ->where('kategoriPeta.0.key', 'wisata')
                ->has('pusat', 2));
    }

    public function test_alamat_lama_peta_desa_dialihkan_ke_peta_wisata(): void
    {
        $this->get('/peta-desa')->assertRedirect('/wisata#peta');
    }

    public function test_admin_menyimpan_titik_dengan_koma_desimal(): void
    {
        $this->actingAs($this->admin())->post('/admin/titik-peta', $this->titik())->assertRedirect('/admin/titik-peta');

        $this->assertSame('-6.0301', (string) (float) TitikPeta::first()->lintang);
    }

    public function test_admin_bisa_membuka_dan_mengubah_titik(): void
    {
        $admin = $this->admin();
        $t = TitikPeta::create(['nama' => 'ATM A', 'kategori' => 'keuangan', 'lintang' => '-6.03', 'bujur' => '106.52', 'diterbitkan' => true]);

        $this->actingAs($admin)->get("/admin/titik-peta/{$t->id}/edit")
            ->assertOk()
            ->assertInertia(fn (Assert $p) => $p->where('titik.nama', 'ATM A'));

        $this->actingAs($admin)->put("/admin/titik-peta/{$t->id}", $this->titik(['nama' => 'ATM BRI']))
            ->assertRedirect('/admin/titik-peta');

        $this->assertSame('ATM BRI', $t->fresh()->nama);
        $this->assertSame(1, TitikPeta::count());
    }

    public function test_titik_menolak_kategori_asing_dan_lintang_bujur_tertukar(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/titik-peta', $this->titik(['kategori' => 'evakuasi']))->assertSessionHasErrors('kategori');
        $this->actingAs($admin)->post('/admin/titik-peta', $this->titik(['lintang' => '106.5', 'bujur' => '-6.03']))->assertSessionHasErrors(['lintang', 'bujur']);
        $this->actingAs($admin)->post('/admin/titik-peta', $this->titik(['lintang' => '']))->assertSessionHasErrors('lintang');
        $this->assertSame(0, TitikPeta::count());
    }

    public function test_admin_titik_peta_hanya_untuk_admin(): void
    {
        $this->get('/admin/titik-peta')->assertRedirect('/login');
        $this->actingAs(User::factory()->create(['is_admin' => false]))->get('/admin/titik-peta')->assertForbidden();
    }
}
