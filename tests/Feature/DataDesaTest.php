<?php

namespace Tests\Feature;

use App\Models\DataKelompok;
use App\Models\User;
use Database\Seeders\KontenDesaSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DataDesaTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['is_admin' => true]);
    }

    /**
     * @param  array<string, mixed>  $ganti
     * @return array<string, mixed>
     */
    private function data(array $ganti = []): array
    {
        return array_merge([
            'kategori' => 'Geografis',
            'judul' => 'Luas wilayah menurut penggunaan lahan',
            'satuan' => 'hektar',
            'urutan' => 5,
            'diterbitkan' => 1,
            'data_contoh' => 0,
            'baris' => [
                ['label' => 'Tambak', 'nilai' => '210.5'],
                ['label' => 'Permukiman', 'nilai' => '180'],
            ],
        ], $ganti);
    }

    public function test_seeder_mengisi_data_contoh_dan_tidak_menggandakan(): void
    {
        $this->seed(KontenDesaSeeder::class);
        $this->seed(KontenDesaSeeder::class);

        $this->assertSame(4, DataKelompok::count());
        $umur = DataKelompok::where('judul', 'Penduduk menurut kelompok umur')->firstOrFail();
        $this->assertSame(5, $umur->baris()->count());
        $this->assertSame(8449, (int) $umur->baris()->sum('nilai'));
    }

    public function test_halaman_informasi_hanya_menampilkan_data_terbit_yang_punya_baris(): void
    {
        $this->seed(KontenDesaSeeder::class);
        DataKelompok::where('judul', 'Penduduk menurut kelompok umur')->update(['diterbitkan' => false]);
        DataKelompok::create(['kategori' => 'B', 'judul' => 'Kosong', 'satuan' => 'orang']);

        $this->get('/informasi-desa')->assertInertia(fn (Assert $page) => $page
            ->component('desa/informasi')
            ->has('dataDesa', 3)
            ->where('dataDesa.0.category', 'Kependudukan dan angkatan kerja')
            ->has('dataDesa.0.rows', 2));
    }

    public function test_admin_menambah_mengubah_dan_menghapus_data(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/data-desa', $this->data())->assertRedirect('/admin/data-desa');
        $kelompok = DataKelompok::firstOrFail();
        $this->assertSame(2, $kelompok->baris()->count());
        $this->assertSame(210.5, $kelompok->baris->first()->angka());

        $ubah = $this->data(['baris' => [['label' => 'Tambak', 'nilai' => '300']]]);
        $this->actingAs($admin)->put("/admin/data-desa/{$kelompok->id}", $ubah)->assertRedirect('/admin/data-desa');
        $this->assertSame(1, $kelompok->baris()->count());
        $this->assertSame(300, $kelompok->baris()->first()->angka());

        $this->actingAs($admin)->delete("/admin/data-desa/{$kelompok->id}")->assertRedirect('/admin/data-desa');
        $this->assertSame(0, DataKelompok::count());
        $this->assertDatabaseCount('data_baris', 0);
    }

    public function test_awalan_huruf_pada_kategori_dihapus_saat_disimpan(): void
    {
        $this->actingAs($this->admin())
            ->post('/admin/data-desa', $this->data(['kategori' => 'B. Pemerintahan desa']))
            ->assertRedirect('/admin/data-desa');

        $this->assertSame('Pemerintahan desa', DataKelompok::firstOrFail()->kategori);
    }

    public function test_data_agama_ditolak(): void
    {
        $this->actingAs($this->admin())
            ->post('/admin/data-desa', $this->data(['judul' => 'Penduduk menurut agama']))
            ->assertSessionHasErrors('judul');

        $this->actingAs($this->admin())
            ->post('/admin/data-desa', $this->data(['baris' => [['label' => 'Islam', 'nilai' => '10']]]))
            ->assertSessionHasErrors('baris.0.label');

        $this->assertSame(0, DataKelompok::count());
    }

    public function test_baris_wajib_dan_angka_tidak_boleh_negatif(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/data-desa', $this->data(['baris' => []]))
            ->assertSessionHasErrors('baris');
        $this->actingAs($admin)->post('/admin/data-desa', $this->data(['baris' => [['label' => 'X', 'nilai' => '-1']]]))
            ->assertSessionHasErrors('baris.0.nilai');
    }

    public function test_pengunjung_tidak_bisa_masuk_admin_data_desa(): void
    {
        $this->get('/admin/data-desa')->assertRedirect('/login');
        $this->actingAs(User::factory()->create(['is_admin' => false]))->get('/admin/data-desa')->assertForbidden();
    }
}
