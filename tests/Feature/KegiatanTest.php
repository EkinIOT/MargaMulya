<?php

namespace Tests\Feature;

use App\Models\Kegiatan;
use App\Models\KegiatanFoto;
use App\Models\Media;
use App\Models\User;
use Database\Seeders\KontenDesaSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Tests\TestCase;

class KegiatanTest extends TestCase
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
            'judul' => 'Perbaikan jalan RW 03',
            'bidang' => 'Pelaksanaan Pembangunan Desa',
            'lokasi' => 'RW 03',
            'deskripsi' => 'Pengerasan jalan.',
            'sumber_dana' => 'Dana Desa',
            'anggaran' => 100000000,
            'realisasi' => 90000000,
            'status' => 'selesai',
            'mulai' => '2026-05-01',
            'selesai' => '2026-06-01',
            'diterbitkan' => 1,
            'data_contoh' => 0,
        ], $ganti);
    }

    public function test_seeder_mengisi_kegiatan_contoh_dengan_foto_dan_tidak_menggandakan(): void
    {
        $this->seed(KontenDesaSeeder::class);
        $this->seed(KontenDesaSeeder::class);

        $this->assertSame(4, Kegiatan::count());
        $this->assertSame(5, KegiatanFoto::count());

        $this->get(route('desa.transparansi'))->assertInertia(fn ($page) => $page
            ->component('desa/transparansi')
            ->has('kegiatan', 4)
            ->where('kegiatan.0.isSample', true));
    }

    public function test_halaman_transparansi_hanya_menampilkan_kegiatan_yang_diterbitkan(): void
    {
        Kegiatan::create($this->data(['judul' => 'Tampil']));
        Kegiatan::create($this->data(['judul' => 'Draf', 'diterbitkan' => false]));

        $this->get(route('desa.transparansi'))->assertInertia(fn ($page) => $page
            ->has('kegiatan', 1)
            ->where('kegiatan.0.title', 'Tampil'));
    }

    public function test_beranda_memuat_pembangunan_berjalan_dan_selesai_tanpa_draf_atau_rencana(): void
    {
        Kegiatan::create($this->data(['judul' => 'Jalan', 'status' => 'berjalan', 'selesai' => null]));
        Kegiatan::create($this->data(['judul' => 'Drainase', 'status' => 'selesai']));
        Kegiatan::create($this->data(['judul' => 'Rencana', 'status' => 'direncanakan', 'mulai' => null, 'selesai' => null]));
        Kegiatan::create($this->data(['judul' => 'Draf', 'status' => 'berjalan', 'diterbitkan' => false]));

        $this->get(route('home'))->assertInertia(fn ($page) => $page
            ->has('pembangunan.berjalan', 1)
            ->where('pembangunan.berjalan.0.title', 'Jalan')
            ->has('pembangunan.selesai', 1)
            ->where('pembangunan.selesai.0.title', 'Drainase')
            ->where('jumlahPembangunan.berjalan', 1)
            ->where('jumlahPembangunan.selesai', 1));
    }

    public function test_admin_mengunggah_foto_dan_foto_dapat_dibuka_publik(): void
    {
        $this->actingAs($this->admin());

        $respons = $this->postJson('/admin/media', [
            'berkas' => UploadedFile::fake()->image('jalan.jpg', 400, 300),
        ])->assertCreated();

        $id = $respons->json('id');
        $this->assertSame('/media/'.$id, $respons->json('url'));

        $this->get('/media/'.$id)
            ->assertOk()
            ->assertHeader('Content-Type', 'image/jpeg');
    }

    public function test_unggah_menolak_berkas_bukan_gambar(): void
    {
        $this->actingAs($this->admin());

        $this->postJson('/admin/media', [
            'berkas' => UploadedFile::fake()->create('surat.pdf', 50, 'application/pdf'),
        ])->assertUnprocessable()->assertJsonValidationErrors('berkas');
    }

    public function test_pengguna_biasa_tidak_boleh_mengunggah_atau_mengelola_kegiatan(): void
    {
        $this->actingAs(User::factory()->create(['is_admin' => false]));

        $this->postJson('/admin/media', ['berkas' => UploadedFile::fake()->image('a.jpg')])->assertForbidden();
        $this->get('/admin/kegiatan')->assertForbidden();
    }

    public function test_admin_menyimpan_kegiatan_beserta_foto_dokumentasi(): void
    {
        $this->actingAs($this->admin());
        $sebelum = Media::create(['nama' => 'a.jpg', 'mime' => 'image/jpeg', 'ukuran' => 3, 'isi' => base64_encode('abc')]);
        $sesudah = Media::create(['nama' => 'b.jpg', 'mime' => 'image/jpeg', 'ukuran' => 3, 'isi' => base64_encode('def')]);

        $this->post('/admin/kegiatan', $this->data([
            'foto' => [
                ['tahap' => 'sebelum', 'media_id' => $sebelum->id, 'keterangan' => 'Jalan rusak', 'tanggal' => '2026-05-01'],
                ['tahap' => 'sesudah', 'media_id' => $sesudah->id, 'keterangan' => 'Jalan selesai', 'tanggal' => '2026-06-01'],
            ],
        ]))->assertRedirect(route('admin.kegiatan.index'));

        $kegiatan = Kegiatan::firstOrFail();
        $this->assertCount(2, $kegiatan->foto);

        $this->get(route('desa.transparansi'))->assertInertia(fn ($page) => $page
            ->where('kegiatan.0.title', 'Perbaikan jalan RW 03')
            ->where('kegiatan.0.photos.0.stage', 'sebelum')
            ->where('kegiatan.0.photos.0.src', '/media/'.$sebelum->id)
            ->where('kegiatan.0.photos.1.stage', 'sesudah'));
    }

    public function test_mengubah_kegiatan_mengganti_foto_dan_membuang_unggahan_yang_tidak_dipakai(): void
    {
        $this->actingAs($this->admin());
        $lama = Media::create(['nama' => 'a.jpg', 'mime' => 'image/jpeg', 'ukuran' => 3, 'isi' => base64_encode('abc')]);
        $baru = Media::create(['nama' => 'b.jpg', 'mime' => 'image/jpeg', 'ukuran' => 3, 'isi' => base64_encode('def')]);

        $kegiatan = Kegiatan::create($this->data());
        $kegiatan->foto()->create(['tahap' => 'sebelum', 'media_id' => $lama->id, 'urutan' => 0]);

        $this->put('/admin/kegiatan/'.$kegiatan->id, $this->data([
            'foto' => [['tahap' => 'sesudah', 'media_id' => $baru->id]],
        ]))->assertRedirect();

        $this->assertDatabaseMissing('media', ['id' => $lama->id]);
        $this->assertDatabaseHas('media', ['id' => $baru->id]);
        $this->assertSame(['sesudah'], $kegiatan->foto()->pluck('tahap')->all());
    }

    public function test_menghapus_kegiatan_membuang_foto_dan_unggahannya(): void
    {
        $this->actingAs($this->admin());
        $media = Media::create(['nama' => 'a.jpg', 'mime' => 'image/jpeg', 'ukuran' => 3, 'isi' => base64_encode('abc')]);
        $kegiatan = Kegiatan::create($this->data());
        $kegiatan->foto()->create(['tahap' => 'sesudah', 'media_id' => $media->id, 'urutan' => 0]);

        $this->delete('/admin/kegiatan/'.$kegiatan->id)->assertRedirect(route('admin.kegiatan.index'));

        $this->assertSame(0, Kegiatan::count());
        $this->assertSame(0, KegiatanFoto::count());
        $this->assertDatabaseMissing('media', ['id' => $media->id]);
    }

    public function test_validasi_kegiatan(): void
    {
        $this->actingAs($this->admin());

        $this->post('/admin/kegiatan', $this->data(['realisasi' => 200000000]))
            ->assertSessionHasErrors('realisasi');
        $this->post('/admin/kegiatan', $this->data(['selesai' => '2026-04-01']))
            ->assertSessionHasErrors('selesai');
        $this->post('/admin/kegiatan', $this->data(['bidang' => 'Lain-lain']))
            ->assertSessionHasErrors('bidang');
        $this->post('/admin/kegiatan', $this->data(['foto' => [['tahap' => 'sesudah']]]))
            ->assertSessionHasErrors('foto.0');

        $this->assertSame(0, Kegiatan::count());
    }
}
