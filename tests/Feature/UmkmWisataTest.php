<?php

namespace Tests\Feature;

use App\Models\DestinasiWisata;
use App\Models\Media;
use App\Models\ProdukUmkm;
use App\Models\User;
use Database\Seeders\KontenDesaSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UmkmWisataTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['is_admin' => true]);
    }

    /** @return array<string, mixed> */
    private function produk(array $ubah = []): array
    {
        return array_merge([
            'nama' => 'Kerupuk Ikan',
            'kategori' => 'Pangan',
            'usaha' => '',
            'harga' => '15000',
            'satuan_harga' => 'per bungkus',
            'deskripsi' => 'Kerupuk ikan gurih.',
            'media_id' => '',
            'gambar' => 'produkKerupuk',
            'whatsapp' => '',
            'unggulan' => '0',
            'urutan' => 1,
            'diterbitkan' => '1',
            'data_contoh' => '1',
        ], $ubah);
    }

    /** @return array<string, mixed> */
    private function destinasi(array $ubah = []): array
    {
        return array_merge([
            'nama' => 'Pantai Pasir Putih',
            'kategori' => 'Pantai',
            'ringkasan' => 'Pantai dengan bale dan warung.',
            'deskripsi' => "Paragraf satu.\n\nParagraf dua.",
            'media_id' => '',
            'gambar' => 'kabarPantai',
            'alamat' => '',
            'lintang' => '',
            'bujur' => '',
            'tautan_peta' => '',
            'fasilitas' => "Bale\n\n14 warung\n",
            'urutan' => 1,
            'diterbitkan' => '1',
            'data_contoh' => '0',
        ], $ubah);
    }

    public function test_pengguna_biasa_ditolak_dari_modul_umkm_dan_wisata(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get('/admin/produk-umkm')->assertForbidden();
        $this->get('/admin/destinasi-wisata')->assertForbidden();
        $this->post('/admin/produk-umkm', $this->produk())->assertForbidden();
    }

    public function test_admin_mengelola_produk_dan_nomor_whatsapp_dirapikan(): void
    {
        $this->actingAs($this->admin());

        $this->get('/admin/produk-umkm')->assertOk();
        $this->get('/admin/produk-umkm/create')->assertOk();

        $this->post('/admin/produk-umkm', $this->produk(['whatsapp' => '0812-3456 7890']))
            ->assertRedirect('/admin/produk-umkm');

        $produk = ProdukUmkm::firstOrFail();
        $this->assertSame('6281234567890', $produk->whatsapp);
        $this->assertNull($produk->usaha);
        $this->assertSame(15000, $produk->harga);

        $this->get("/admin/produk-umkm/{$produk->id}/edit")->assertOk();
        $this->put("/admin/produk-umkm/{$produk->id}", $this->produk(['nama' => 'Kerupuk Udang']))
            ->assertRedirect('/admin/produk-umkm');
        $this->assertSame('Kerupuk Udang', $produk->fresh()->nama);

        $this->delete("/admin/produk-umkm/{$produk->id}")->assertRedirect('/admin/produk-umkm');
        $this->assertSame(0, ProdukUmkm::count());
    }

    public function test_produk_menolak_foto_kosong_nomor_salah_dan_kategori_asing(): void
    {
        $this->actingAs($this->admin());

        $this->post('/admin/produk-umkm', $this->produk(['gambar' => '', 'media_id' => '']))
            ->assertSessionHasErrors(['media_id', 'gambar']);
        $this->post('/admin/produk-umkm', $this->produk(['whatsapp' => '12345']))
            ->assertSessionHasErrors('whatsapp');
        $this->post('/admin/produk-umkm', $this->produk(['kategori' => 'Elektronik']))
            ->assertSessionHasErrors('kategori');
        $this->post('/admin/produk-umkm', $this->produk(['harga' => 'Rp15.000']))
            ->assertSessionHasErrors('harga');
        $this->post('/admin/produk-umkm', $this->produk(['gambar' => 'tidakAda']))
            ->assertSessionHasErrors('gambar');

        $this->assertSame(0, ProdukUmkm::count());
    }

    public function test_produk_boleh_memakai_foto_unggahan(): void
    {
        $this->actingAs($this->admin());
        $media = Media::create(['nama' => 'a.jpg', 'mime' => 'image/jpeg', 'ukuran' => 3, 'isi' => base64_encode('abc')]);

        $this->post('/admin/produk-umkm', $this->produk(['gambar' => '', 'media_id' => $media->id]))
            ->assertRedirect('/admin/produk-umkm');

        $this->assertSame("/media/{$media->id}", ProdukUmkm::firstOrFail()->toPublik()['src']);
        $this->assertNull(ProdukUmkm::firstOrFail()->toPublik()['imageKey']);

        $this->post('/admin/produk-umkm', $this->produk(['gambar' => '', 'media_id' => 99999]))
            ->assertSessionHasErrors('media_id');
    }

    public function test_admin_mengelola_destinasi_dan_koordinat_opsional(): void
    {
        $this->actingAs($this->admin());

        $this->get('/admin/destinasi-wisata')->assertOk();
        $this->get('/admin/destinasi-wisata/create')->assertOk();

        $this->post('/admin/destinasi-wisata', $this->destinasi())->assertRedirect('/admin/destinasi-wisata');
        $tanpaTitik = DestinasiWisata::firstOrFail();
        $this->assertNull($tanpaTitik->lintang);
        $this->assertNull($tanpaTitik->alamat);

        $this->post('/admin/destinasi-wisata', $this->destinasi([
            'nama' => 'Dermaga',
            'lintang' => '-6,0312345',
            'bujur' => '106.5123456',
        ]))->assertRedirect('/admin/destinasi-wisata');

        $dermaga = DestinasiWisata::where('nama', 'Dermaga')->firstOrFail();
        $this->assertEqualsWithDelta(-6.0312345, (float) $dermaga->lintang, 0.0000001);
        $this->get("/admin/destinasi-wisata/{$dermaga->id}/edit")->assertOk();

        $this->delete("/admin/destinasi-wisata/{$dermaga->id}")->assertRedirect('/admin/destinasi-wisata');
        $this->assertSame(1, DestinasiWisata::count());
    }

    public function test_destinasi_menolak_koordinat_tertukar_setengah_terisi_dan_tautan_tidak_aman(): void
    {
        $this->actingAs($this->admin());

        // Lintang dan bujur tertukar.
        $this->post('/admin/destinasi-wisata', $this->destinasi(['lintang' => '106.5', 'bujur' => '-6.03']))
            ->assertSessionHasErrors(['lintang', 'bujur']);
        // Hanya satu terisi.
        $this->post('/admin/destinasi-wisata', $this->destinasi(['lintang' => '-6.03']))
            ->assertSessionHasErrors('bujur');
        $this->post('/admin/destinasi-wisata', $this->destinasi(['tautan_peta' => 'http://contoh.test/peta']))
            ->assertSessionHasErrors('tautan_peta');
        $this->post('/admin/destinasi-wisata', $this->destinasi(['tautan_peta' => 'javascript:alert(1)']))
            ->assertSessionHasErrors('tautan_peta');

        $this->assertSame(0, DestinasiWisata::count());
    }

    public function test_halaman_umkm_hanya_memuat_produk_terbit_dan_unggulan_lebih_dulu(): void
    {
        ProdukUmkm::create(['nama' => 'Biasa', 'kategori' => 'Pangan', 'deskripsi' => 'a', 'gambar' => 'produkKerupuk', 'urutan' => 1, 'diterbitkan' => true]);
        ProdukUmkm::create(['nama' => 'Unggulan', 'kategori' => 'Kerajinan', 'deskripsi' => 'b', 'gambar' => 'produkBatok', 'urutan' => 5, 'unggulan' => true, 'diterbitkan' => true]);
        ProdukUmkm::create(['nama' => 'Draf', 'kategori' => 'Pangan', 'deskripsi' => 'c', 'gambar' => 'produkAnyaman', 'urutan' => 0, 'diterbitkan' => false]);

        $this->get(route('desa.umkm'))->assertInertia(fn ($page) => $page
            ->component('desa/umkm')
            ->has('produk', 2)
            ->where('produk.0.name', 'Unggulan')
            ->where('produk.0.featured', true)
            ->where('produk.1.name', 'Biasa')
            ->has('kategoriProduk'));
    }

    public function test_halaman_wisata_hanya_memuat_destinasi_terbit_sesuai_urutan(): void
    {
        DestinasiWisata::create(['nama' => 'Kedua', 'kategori' => 'Pantai', 'ringkasan' => 'x', 'deskripsi' => 'x', 'gambar' => 'kabarPantai', 'urutan' => 2, 'diterbitkan' => true]);
        DestinasiWisata::create(['nama' => 'Pertama', 'kategori' => 'Pantai', 'ringkasan' => 'x', 'deskripsi' => 'x', 'gambar' => 'kabarPantai', 'urutan' => 1, 'diterbitkan' => true, 'lintang' => -6.03, 'bujur' => 106.5]);
        DestinasiWisata::create(['nama' => 'Tersembunyi', 'kategori' => 'Pantai', 'ringkasan' => 'x', 'deskripsi' => 'x', 'gambar' => 'kabarPantai', 'urutan' => 0, 'diterbitkan' => false]);

        $this->get(route('desa.wisata'))->assertInertia(fn ($page) => $page
            ->component('desa/wisata')
            ->has('destinasi', 2)
            ->where('destinasi.0.name', 'Pertama')
            ->where('destinasi.0.lat', fn ($v) => abs($v - -6.03) < 0.00001)
            ->where('destinasi.1.name', 'Kedua')
            ->where('destinasi.1.lat', null)
            ->where('destinasi.1.lng', null));
    }

    public function test_alamat_potensi_lama_dialihkan_ke_umkm(): void
    {
        $this->get('/potensi')->assertRedirect('/umkm')->assertStatus(301);
    }

    public function test_beranda_memuat_cuplikan_dan_jumlah(): void
    {
        foreach (range(1, 6) as $i) {
            ProdukUmkm::create(['nama' => "Produk {$i}", 'kategori' => 'Pangan', 'deskripsi' => 'a', 'gambar' => 'produkKerupuk', 'urutan' => $i, 'diterbitkan' => true]);
        }

        $this->get(route('home'))->assertInertia(fn ($page) => $page
            ->has('produk', 3)
            ->where('jumlahProduk', 6)
            ->has('destinasi', 0)
            ->where('jumlahDestinasi', 0));
    }

    public function test_seeder_produk_dan_destinasi_aman_dijalankan_berulang_dan_tidak_mengarang_kontak(): void
    {
        $this->seed(KontenDesaSeeder::class);
        $this->seed(KontenDesaSeeder::class);

        $this->assertSame(3, ProdukUmkm::count());
        $this->assertSame(1, DestinasiWisata::count());

        // Nomor WhatsApp, nama usaha, dan koordinat tidak boleh dikarang.
        $this->assertSame(0, ProdukUmkm::whereNotNull('whatsapp')->count());
        $this->assertSame(0, ProdukUmkm::whereNotNull('usaha')->count());
        $this->assertSame(0, ProdukUmkm::where('data_contoh', false)->count());
        $this->assertSame(0, DestinasiWisata::whereNotNull('lintang')->count());

        $this->get(route('desa.umkm'))->assertOk();
        $this->get(route('desa.wisata'))->assertOk();
        $this->get(route('home'))->assertOk();
    }

    public function test_destinasi_memecah_fasilitas_per_baris(): void
    {
        $d = DestinasiWisata::create([
            'nama' => 'Pantai', 'kategori' => 'Pantai', 'ringkasan' => 'x', 'deskripsi' => "A\n\nB",
            'gambar' => 'kabarPantai', 'fasilitas' => "Bale\n\n 14 warung \n", 'diterbitkan' => true,
        ]);

        $this->assertSame(['Bale', '14 warung'], $d->toPublik()['facilities']);
        $this->assertSame(['A', 'B'], $d->toPublik()['paragraphs']);
        $this->assertSame([], $d->toPublik()['activities']);
    }
}
