<?php

namespace Tests\Feature;

use App\Models\Galeri;
use App\Models\LogAktivitas;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RiwayatAktivitasTest extends TestCase
{
    use RefreshDatabase;

    private function admin(array $atribut = []): User
    {
        return User::factory()->create(['is_admin' => true] + $atribut);
    }

    public function test_pengguna_biasa_tidak_bisa_membuka_riwayat(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get(route('admin.riwayat.index'))->assertForbidden();
    }

    public function test_login_berhasil_dicatat_dan_mengisi_login_terakhir(): void
    {
        $admin = $this->admin(['name' => 'Bu Sekdes']);

        $this->post(route('login.store'), ['email' => $admin->email, 'password' => 'password']);

        $log = LogAktivitas::firstOrFail();
        $this->assertSame('login', $log->aksi);
        $this->assertSame($admin->id, $log->user_id);
        $this->assertSame('Bu Sekdes', $log->nama);
        $this->assertNotNull($admin->fresh()->last_login_at);
    }

    public function test_login_gagal_dicatat_tanpa_kata_sandi(): void
    {
        $admin = $this->admin();

        $this->post(route('login.store'), ['email' => $admin->email, 'password' => 'salah-total']);

        $log = LogAktivitas::firstOrFail();
        $this->assertSame('login_gagal', $log->aksi);
        $this->assertSame($admin->email, $log->target);
        $this->assertStringNotContainsString('salah-total', json_encode($log->toArray()));
        $this->assertNull($admin->fresh()->last_login_at);
    }

    public function test_tambah_ubah_dan_hapus_konten_oleh_admin_dicatat(): void
    {
        $admin = $this->admin(['name' => 'Pak Kades']);
        $this->actingAs($admin);

        $foto = Galeri::create(['gambar' => 'kantorDesa', 'kategori' => 'Kantor Desa', 'keterangan' => 'Kantor desa', 'urutan' => 1, 'diterbitkan' => true]);
        $foto->update(['keterangan' => 'Kantor desa baru']);
        $foto->delete();

        $this->assertSame(['tambah', 'ubah', 'hapus'], LogAktivitas::orderBy('id')->pluck('aksi')->all());

        $ubah = LogAktivitas::where('aksi', 'ubah')->firstOrFail();
        $this->assertSame('Galeri: Kantor desa baru', $ubah->target);
        $this->assertSame('Kolom: keterangan', $ubah->keterangan);
        $this->assertSame('Pak Kades', $ubah->nama);
    }

    public function test_perubahan_tanpa_admin_login_tidak_dicatat(): void
    {
        Galeri::create(['gambar' => 'kantorDesa', 'kategori' => 'Kantor Desa', 'keterangan' => 'Seeder', 'urutan' => 1, 'diterbitkan' => true]);

        $this->assertSame(0, LogAktivitas::count());
    }

    public function test_menonaktifkan_admin_dicatat(): void
    {
        $saya = $this->admin();
        $lain = $this->admin();

        $this->actingAs($saya)
            ->patch(route('admin.kelola-admin.update', $lain), ['aktif' => false])
            ->assertRedirect();

        $log = LogAktivitas::where('aksi', 'admin_nonaktif')->firstOrFail();
        $this->assertSame($lain->email, $log->target);
        $this->assertSame($saya->id, $log->user_id);
    }

    public function test_halaman_riwayat_menampilkan_dan_menyaring(): void
    {
        $admin = $this->admin();
        LogAktivitas::catat('login', 'a@desa.test', null, $admin);
        LogAktivitas::catat('hapus', 'Berita: Lama', null, $admin);

        $this->actingAs($admin)
            ->get(route('admin.riwayat.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/riwayat/index')
                ->has('baris.data', 2)
                ->where('baris.data.0.aksi', 'hapus'));

        $this->actingAs($admin)
            ->get(route('admin.riwayat.index', ['aksi' => 'login']))
            ->assertInertia(fn ($page) => $page
                ->has('baris.data', 1)
                ->where('baris.data.0.aksi', 'login'));
    }

    public function test_login_terakhir_tampil_di_kelola_admin(): void
    {
        $admin = $this->admin(['last_login_at' => now()]);

        $this->actingAs($admin)
            ->get(route('admin.kelola-admin.index'))
            ->assertInertia(fn ($page) => $page->whereNot('daftar.0.terakhir_login', null));
    }
}
