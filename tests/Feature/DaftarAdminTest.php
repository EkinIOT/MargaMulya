<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DaftarAdminTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @param  array<string, mixed>  $ganti
     * @return array<string, mixed>
     */
    private function data(array $ganti = []): array
    {
        return array_merge([
            'name' => 'Admin Baru',
            'email' => 'baru@contoh.id',
            'password' => 'kata-sandi-panjang-1',
            'password_confirmation' => 'kata-sandi-panjang-1',
            'kode' => 'rahasia-desa',
        ], $ganti);
    }

    public function test_halaman_mati_bila_kode_undangan_kosong(): void
    {
        config(['admin.kode_undangan' => null]);

        $this->get('/daftar-admin')->assertNotFound();
        $this->post('/daftar-admin', $this->data())->assertNotFound();
        $this->assertSame(0, User::count());
    }

    public function test_kode_benar_membuat_admin_dan_langsung_masuk(): void
    {
        config(['admin.kode_undangan' => 'rahasia-desa']);

        $this->get('/daftar-admin')->assertOk();
        $this->post('/daftar-admin', $this->data())->assertRedirect(route('dashboard'));

        $admin = User::where('email', 'baru@contoh.id')->firstOrFail();
        $this->assertTrue($admin->is_admin);
        $this->assertNotNull($admin->email_verified_at);
        $this->assertAuthenticatedAs($admin);
        $this->get(route('dashboard'))->assertOk();
    }

    public function test_kode_salah_ditolak(): void
    {
        config(['admin.kode_undangan' => 'rahasia-desa']);

        $this->post('/daftar-admin', $this->data(['kode' => 'salah']))->assertSessionHasErrors('kode');
        $this->assertSame(0, User::count());
        $this->assertGuest();
    }

    public function test_kata_sandi_pendek_dan_email_ganda_ditolak(): void
    {
        config(['admin.kode_undangan' => 'rahasia-desa']);
        User::factory()->create(['email' => 'ada@contoh.id']);

        $this->post('/daftar-admin', $this->data(['password' => 'pendek', 'password_confirmation' => 'pendek']))
            ->assertSessionHasErrors('password');
        $this->post('/daftar-admin', $this->data(['email' => 'ada@contoh.id']))
            ->assertSessionHasErrors('email');
        $this->assertSame(1, User::count());
    }
}
