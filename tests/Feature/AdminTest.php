<?php

namespace Tests\Feature;

use App\Models\Aspirasi;
use App\Models\Pengumuman;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminTest extends TestCase
{
    use RefreshDatabase;

    private function data(array $override = []): array
    {
        return array_merge([
            'judul' => 'Kerja bakti pantai',
            'isi' => 'Warga diharapkan hadir membawa karung dan sarung tangan.',
            'tanggal' => '2026-11-26',
            'penting' => false,
            'popup' => false,
            'diterbitkan' => true,
            'data_contoh' => true,
        ], $override);
    }

    public function test_tamu_dan_pengguna_biasa_ditolak_dari_semua_halaman_admin(): void
    {
        foreach (['admin.pengumuman.index', 'admin.pengumuman.create', 'admin.aspirasi.index', 'admin.titik-peta.index', 'admin.zona-rob.index'] as $nama) {
            $this->get(route($nama))->assertRedirect(route('login'));
        }

        $this->actingAs(User::factory()->create());

        foreach (['admin.pengumuman.index', 'admin.pengumuman.create', 'admin.aspirasi.index', 'admin.titik-peta.index', 'admin.zona-rob.index'] as $nama) {
            $this->get(route($nama))->assertForbidden();
        }

        $this->post(route('admin.pengumuman.store'), $this->data())->assertForbidden();
        $this->assertSame(0, Pengumuman::count());
    }

    public function test_pendaftaran_publik_dimatikan(): void
    {
        $this->get('/register')->assertNotFound();
    }

    public function test_admin_membuat_mengubah_dan_menghapus_pengumuman(): void
    {
        $this->actingAs(User::factory()->create(['is_admin' => true]));

        $this->post(route('admin.pengumuman.store'), $this->data())
            ->assertRedirect(route('admin.pengumuman.index'));
        $pengumuman = Pengumuman::firstOrFail();

        $this->get(route('admin.pengumuman.index'))->assertOk();
        $this->get(route('admin.pengumuman.edit', $pengumuman))->assertOk();

        $this->put(route('admin.pengumuman.update', $pengumuman), $this->data(['judul' => 'Judul baru']))
            ->assertRedirect(route('admin.pengumuman.index'));
        $this->assertSame('Judul baru', $pengumuman->fresh()->judul);

        $this->delete(route('admin.pengumuman.destroy', $pengumuman))
            ->assertRedirect(route('admin.pengumuman.index'));
        $this->assertSame(0, Pengumuman::count());
    }

    public function test_pengumuman_tidak_valid_ditolak(): void
    {
        $this->actingAs(User::factory()->create(['is_admin' => true]));

        $this->post(route('admin.pengumuman.store'), $this->data([
            'judul' => '',
            'tampil_mulai' => '2026-12-10',
            'tampil_selesai' => '2026-12-01',
        ]))->assertSessionHasErrors(['judul', 'tampil_selesai']);
    }

    public function test_hanya_pengumuman_terbit_dan_dalam_jendela_tampil_yang_dikirim_ke_publik(): void
    {
        Pengumuman::create($this->data(['judul' => 'Tampil']));
        Pengumuman::create($this->data(['judul' => 'Draf', 'diterbitkan' => false]));
        Pengumuman::create($this->data(['judul' => 'Belum mulai', 'tampil_mulai' => now()->addDays(3)->toDateString()]));
        Pengumuman::create($this->data(['judul' => 'Sudah lewat', 'tampil_selesai' => now()->subDay()->toDateString()]));

        $this->get(route('home'))
            ->assertInertia(fn ($page) => $page
                ->has('pengumuman', 1)
                ->where('pengumuman.0.title', 'Tampil'));
    }

    public function test_pengumuman_tidak_dimuat_di_halaman_admin(): void
    {
        Pengumuman::create($this->data());
        $this->actingAs(User::factory()->create(['is_admin' => true]));

        $this->get(route('dashboard'))->assertInertia(fn ($page) => $page->where('pengumuman', []));
    }

    public function test_admin_mengubah_status_aspirasi(): void
    {
        $this->actingAs(User::factory()->create(['is_admin' => true]));
        $aspirasi = Aspirasi::create([
            'kategori' => 'Pertanyaan',
            'pesan' => 'Jam buka kantor desa kapan saja?',
        ]);

        $this->get(route('admin.aspirasi.index'))->assertOk();

        $this->patch(route('admin.aspirasi.update', $aspirasi), ['status' => 'selesai'])->assertRedirect();
        $this->assertSame('selesai', $aspirasi->fresh()->status);

        $this->patch(route('admin.aspirasi.update', $aspirasi), ['status' => 'asal'])
            ->assertSessionHasErrors('status');
    }

    public function test_admin_dari_env_dibuat_dan_tidak_mengubah_kata_sandi_akun_yang_ada(): void
    {
        config([
            'admin.nama' => 'Admin Desa',
            'admin.email' => 'admin@desa.test',
            'admin.kata_sandi' => 'kata-sandi-panjang-1',
        ]);

        $this->artisan('admin:dari-env')->assertSuccessful();

        $admin = User::where('email', 'admin@desa.test')->firstOrFail();
        $this->assertTrue($admin->is_admin);
        $sandiAwal = $admin->password;

        config(['admin.kata_sandi' => 'kata-sandi-lain-2']);
        $this->artisan('admin:dari-env')->assertSuccessful();

        $this->assertSame($sandiAwal, $admin->refresh()->password);
        $this->assertSame(1, User::where('email', 'admin@desa.test')->count());
    }

    public function test_admin_dari_env_dilewati_bila_tidak_diisi_dan_menolak_kata_sandi_pendek(): void
    {
        config(['admin.email' => null, 'admin.kata_sandi' => null]);
        $this->artisan('admin:dari-env')->assertSuccessful();
        $this->assertSame(0, User::count());

        config(['admin.email' => 'admin@desa.test', 'admin.kata_sandi' => 'pendek']);
        $this->artisan('admin:dari-env')->assertFailed();
        $this->assertSame(0, User::count());
    }
}
