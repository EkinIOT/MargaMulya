<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class KelolaAdminTest extends TestCase
{
    use RefreshDatabase;

    public function test_pengguna_biasa_tidak_bisa_membuka_kelola_admin(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get(route('admin.kelola-admin.index'))->assertForbidden();
    }

    public function test_admin_aktif_melihat_daftar_admin(): void
    {
        $saya = User::factory()->create(['is_admin' => true]);
        User::factory()->create(['is_admin' => true, 'is_active' => false, 'name' => 'Admin Lama']);
        User::factory()->create(['name' => 'Warga Biasa']);

        $this->actingAs($saya)
            ->get(route('admin.kelola-admin.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->component('admin/kelola-admin/index')
                ->has('daftar', 2)
                ->where('daftar.0.saya', true)
                ->where('daftar.1.aktif', false));
    }

    public function test_admin_menonaktifkan_dan_mengaktifkan_admin_lain(): void
    {
        $saya = User::factory()->create(['is_admin' => true]);
        $lain = User::factory()->create(['is_admin' => true]);

        $this->actingAs($saya)
            ->patch(route('admin.kelola-admin.update', $lain), ['aktif' => false])
            ->assertRedirect();
        $this->assertFalse($lain->fresh()->is_active);

        $this->patch(route('admin.kelola-admin.update', $lain), ['aktif' => true])->assertRedirect();
        $this->assertTrue($lain->fresh()->is_active);
    }

    public function test_admin_nonaktif_ditolak_dari_cms(): void
    {
        $admin = User::factory()->create(['is_admin' => true, 'is_active' => false]);

        $this->actingAs($admin)->get(route('admin.pengumuman.index'))->assertForbidden();
    }

    public function test_tidak_bisa_menonaktifkan_diri_sendiri(): void
    {
        $saya = User::factory()->create(['is_admin' => true]);
        User::factory()->create(['is_admin' => true]);

        $this->actingAs($saya)
            ->from(route('admin.kelola-admin.index'))
            ->patch(route('admin.kelola-admin.update', $saya), ['aktif' => false])
            ->assertSessionHasErrors('aktif');
        $this->assertTrue($saya->fresh()->is_active);
    }

    public function test_menonaktifkan_menghapus_sesi_admin_tersebut(): void
    {
        config(['session.driver' => 'database']);
        $saya = User::factory()->create(['is_admin' => true]);
        $lain = User::factory()->create(['is_admin' => true]);
        DB::table('sessions')->insert(['id' => 'abc', 'user_id' => $lain->id, 'payload' => '', 'last_activity' => time()]);

        $this->actingAs($saya)->patch(route('admin.kelola-admin.update', $lain), ['aktif' => false]);

        $this->assertSame(0, DB::table('sessions')->where('user_id', $lain->id)->count());
    }

    public function test_admin_dari_env_tidak_mengaktifkan_kembali_admin_nonaktif(): void
    {
        config(['admin.email' => 'a@desa.id', 'admin.kata_sandi' => 'kata-sandi-panjang-12']);
        $admin = User::factory()->create(['email' => 'a@desa.id', 'is_admin' => true, 'is_active' => false]);

        $this->artisan('admin:dari-env')->assertSuccessful();

        $this->assertFalse($admin->fresh()->is_active);
    }
}
