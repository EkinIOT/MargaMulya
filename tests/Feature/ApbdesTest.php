<?php

namespace Tests\Feature;

use App\Models\User;
use App\Support\Apbdes;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ApbdesTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @param  array<string, mixed>  $ganti
     * @return array<string, mixed>
     */
    private function data(array $ganti = []): array
    {
        return array_merge([
            'tahun' => 2026,
            'per' => '30 November 2026',
            'contoh' => 0,
            'pendapatan' => [
                ['label' => 'Dana Desa', 'anggaran' => 1000000, 'realisasi' => 400000],
            ],
            'belanja' => [
                ['label' => 'Pembangunan', 'anggaran' => 900000, 'realisasi' => 300000],
            ],
            'pembiayaan' => [
                ['label' => 'Sisa tahun lalu', 'anggaran' => 50000, 'realisasi' => 50000, 'jenis' => 'penerimaan'],
                ['label' => 'Modal BUMDes', 'anggaran' => 20000, 'realisasi' => 0, 'jenis' => 'pengeluaran'],
            ],
        ], $ganti);
    }

    public function test_halaman_publik_memakai_angka_contoh_sebelum_admin_menyimpan(): void
    {
        $this->get(route('desa.transparansi'))->assertInertia(fn (Assert $page) => $page
            ->where('apbdes.isSample', true)
            ->where('apbdes.year', 2026)
            ->has('apbdes.groups', 3)
            ->where('apbdes.groups.0.id', 'pendapatan'));
    }

    public function test_hanya_admin_yang_bisa_membuka_dan_menyimpan(): void
    {
        $this->get('/admin/apbdes')->assertRedirect(route('login'));

        $this->actingAs(User::factory()->create());
        $this->get('/admin/apbdes')->assertForbidden();
        $this->put('/admin/apbdes', $this->data())->assertForbidden();
    }

    public function test_admin_menyimpan_dan_halaman_publik_mengikutinya(): void
    {
        $this->actingAs(User::factory()->create(['is_admin' => true]));

        $this->get('/admin/apbdes')->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('admin/apbdes')
            ->has('apbdes.kelompok', 3));

        $this->put('/admin/apbdes', $this->data())->assertRedirect()->assertSessionHasNoErrors();

        $this->get(route('desa.transparansi'))->assertInertia(fn (Assert $page) => $page
            ->where('apbdes.isSample', false)
            ->where('apbdes.asOf', '30 November 2026')
            ->where('apbdes.groups.0.lines.0.label', 'Dana Desa')
            ->where('apbdes.groups.0.lines.0.anggaran', 1000000)
            ->where('apbdes.groups.2.lines.0.sign', null)
            ->where('apbdes.groups.2.lines.1.sign', -1));
    }

    public function test_angka_negatif_dan_baris_kosong_ditolak(): void
    {
        $this->actingAs(User::factory()->create(['is_admin' => true]));

        $this->put('/admin/apbdes', $this->data(['belanja' => [
            ['label' => '', 'anggaran' => -1, 'realisasi' => 'abc'],
        ]]))->assertSessionHasErrors(['belanja.0.label', 'belanja.0.anggaran', 'belanja.0.realisasi']);

        $this->put('/admin/apbdes', $this->data(['pendapatan' => []]))->assertSessionHasErrors('pendapatan');

        $this->assertSame(true, Apbdes::publik()['isSample']);
    }
}
