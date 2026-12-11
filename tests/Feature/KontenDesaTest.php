<?php

namespace Tests\Feature;

use App\Models\Agenda;
use App\Models\Berita;
use App\Models\Galeri;
use App\Models\Media;
use App\Models\Pengaturan;
use App\Models\User;
use App\Support\KontenDesa;
use Database\Seeders\KontenDesaSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class KontenDesaTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['is_admin' => true]);
    }

    public function test_daftar_gambar_sama_dengan_kunci_images_di_frontend(): void
    {
        $kode = file_get_contents(resource_path('js/data/homepage.ts'));
        preg_match('/export const images = \{(.*?)\n\} satisfies/s', $kode, $blok);
        preg_match_all('/^    (\w+): \{/m', $blok[1] ?? '', $kunci);

        $dariFrontend = $kunci[1];
        $dariBackend = KontenDesa::GAMBAR;
        sort($dariFrontend);
        sort($dariBackend);

        $this->assertNotEmpty($dariFrontend);
        $this->assertSame($dariFrontend, $dariBackend);
    }

    public function test_pengguna_biasa_ditolak_dari_modul_konten(): void
    {
        $this->actingAs(User::factory()->create());

        foreach (['berita', 'agenda', 'galeri'] as $modul) {
            $this->get("/admin/{$modul}")->assertForbidden();
        }
        $this->get('/admin/profil')->assertForbidden();
        $this->put('/admin/profil', [])->assertForbidden();
    }

    public function test_admin_mengelola_berita(): void
    {
        $this->actingAs($this->admin());
        $data = [
            'judul' => 'Kerja bakti pantai',
            'kategori' => 'Lingkungan',
            'tanggal' => '2026-11-20',
            'ringkasan' => 'Warga membersihkan pantai.',
            'isi' => "Paragraf satu.\n\nParagraf dua.",
            'sumber' => 'Pemerintah Desa',
            'gambar' => 'kabarPantai',
            'diterbitkan' => true,
            'data_contoh' => true,
        ];

        $this->post('/admin/berita', $data)->assertRedirect('/admin/berita');
        $this->post('/admin/berita', $data);

        $slug = Berita::orderBy('id')->pluck('slug')->all();
        $this->assertSame(['kerja-bakti-pantai', 'kerja-bakti-pantai-2'], $slug);

        $berita = Berita::firstOrFail();
        $this->get('/admin/berita')->assertOk();
        $this->get("/admin/berita/{$berita->id}/edit")->assertOk();
        $this->put("/admin/berita/{$berita->id}", array_merge($data, ['judul' => 'Judul baru']));
        $this->assertSame('Judul baru', $berita->fresh()->judul);
        $this->delete("/admin/berita/{$berita->id}")->assertRedirect('/admin/berita');
        $this->assertSame(1, Berita::count());
    }

    public function test_berita_dengan_gambar_atau_kategori_asing_ditolak(): void
    {
        $this->actingAs($this->admin());

        $this->post('/admin/berita', [
            'judul' => 'X',
            'kategori' => 'Tidak ada',
            'tanggal' => '2026-11-20',
            'ringkasan' => 'R',
            'isi' => 'I',
            'sumber' => 'S',
            'gambar' => '../../etc/passwd',
        ])->assertSessionHasErrors(['kategori', 'gambar']);

        $this->assertSame(0, Berita::count());
    }

    public function test_admin_mengelola_agenda_dan_galeri(): void
    {
        $this->actingAs($this->admin());

        $this->post('/admin/agenda', [
            'judul' => 'Setor sampah',
            'tanggal' => '2026-12-05',
            'waktu' => '08.00 – 11.00 WIB',
            'tempat' => 'Titik kumpul RT',
            'kategori' => 'Lingkungan',
            'diterbitkan' => true,
            'data_contoh' => true,
        ])->assertRedirect('/admin/agenda');
        $this->assertSame(1, Agenda::count());
        $this->get('/admin/agenda')->assertOk();

        $this->post('/admin/galeri', [
            'gambar' => 'kantorDesa',
            'kategori' => 'Kantor Desa',
            'keterangan' => 'Kantor Desa Marga Mulya',
            'urutan' => 1,
            'diterbitkan' => true,
        ])->assertRedirect('/admin/galeri');
        $this->assertSame(1, Galeri::count());
        $this->get('/admin/galeri')->assertOk();
    }

    public function test_admin_menambah_foto_galeri_dari_unggahan(): void
    {
        $this->actingAs($this->admin());
        $media = Media::create(['nama' => 'kegiatan.jpg', 'mime' => 'image/jpeg', 'ukuran' => 10, 'isi' => base64_encode('x')]);

        $this->post('/admin/galeri', [
            'media_id' => $media->id,
            'gambar' => '',
            'kategori' => 'Kantor Desa',
            'keterangan' => 'Kerja bakti di dusun',
            'urutan' => 1,
            'diterbitkan' => true,
        ])->assertRedirect('/admin/galeri');

        $foto = Galeri::firstOrFail();
        $this->assertSame($media->id, $foto->media_id);
        $this->assertNull($foto->gambar);

        $this->get(route('desa.galeri'))->assertInertia(fn ($page) => $page
            ->where('galeri.0.src', '/media/'.$media->id)
            ->where('galeri.0.image', null));
    }

    public function test_foto_galeri_wajib_punya_foto_unggahan_atau_bawaan(): void
    {
        $this->actingAs($this->admin());

        $this->post('/admin/galeri', [
            'kategori' => 'Kantor Desa',
            'keterangan' => 'Tanpa foto',
            'urutan' => 1,
        ])->assertSessionHasErrors(['media_id', 'gambar']);

        $this->assertSame(0, Galeri::count());
    }

    public function test_publik_hanya_menerima_berita_dan_agenda_terbit_termasuk_arsip(): void
    {
        $dasar = [
            'kategori' => 'Lingkungan', 'ringkasan' => 'R', 'isi' => 'Isi.', 'sumber' => 'S',
            'gambar' => 'kabarPantai', 'data_contoh' => false,
        ];
        Berita::create($dasar + ['judul' => 'Tampil', 'tanggal' => '2026-11-01', 'diterbitkan' => true]);
        Berita::create($dasar + ['judul' => 'Draf', 'tanggal' => '2026-11-02', 'diterbitkan' => false]);

        $agenda = ['waktu' => '08.00', 'tempat' => 'Balai', 'kategori' => 'Lingkungan', 'diterbitkan' => true, 'data_contoh' => false];
        Agenda::create($agenda + ['judul' => 'Mendatang', 'tanggal' => now()->addDays(5)->toDateString()]);
        Agenda::create($agenda + ['judul' => 'Sudah lama', 'tanggal' => now()->subDays(90)->toDateString()]);
        Agenda::create($agenda + ['judul' => 'Draf agenda', 'tanggal' => now()->addDays(2)->toDateString(), 'diterbitkan' => false]);

        $this->get(route('home'))->assertInertia(fn ($page) => $page
            ->has('berita', 1)
            ->where('berita.0.title', 'Tampil')
            ->has('agenda', 2)
            ->where('agenda.0.title', 'Sudah lama')
            ->where('agenda.1.title', 'Mendatang'));
    }

    public function test_agenda_jejak_hijau_menyimpan_hasil_foto_dan_jumlah_bibit(): void
    {
        $this->actingAs($this->admin());

        $this->post('/admin/agenda', [
            'judul' => 'Penanaman mangrove',
            'tanggal' => '2025-04-24',
            'waktu' => '',
            'tempat' => 'Pesisir',
            'kategori' => 'Lingkungan',
            'gambar' => 'jejakPenanaman',
            'hasil' => 'Dilakukan bersama 100 relawan.',
            'sumber' => 'TFI',
            'jejak_hijau' => true,
            'jumlah_bibit' => '1000',
            'diterbitkan' => true,
            'data_contoh' => false,
        ])->assertRedirect('/admin/agenda');

        $agenda = Agenda::firstOrFail();
        $this->assertNull($agenda->waktu);
        $this->assertSame(1000, $agenda->jumlah_bibit);
        $this->assertTrue($agenda->jejak_hijau);

        $this->get(route('home'))->assertInertia(fn ($page) => $page
            ->where('agenda.0.greenTrail', true)
            ->where('agenda.0.seedlings', 1000)
            ->where('agenda.0.image', 'jejakPenanaman')
            ->where('agenda.0.time', null));

        $this->get("/admin/agenda/{$agenda->id}/edit")->assertInertia(fn ($page) => $page
            ->where('agenda.jumlah_bibit', 1000)
            ->where('agenda.waktu', null));
    }

    public function test_agenda_dengan_foto_asing_atau_bibit_tidak_valid_ditolak(): void
    {
        $this->actingAs($this->admin());

        $this->post('/admin/agenda', [
            'judul' => 'X', 'tanggal' => '2026-12-01', 'tempat' => 'Balai', 'kategori' => 'Lingkungan',
            'gambar' => 'tidak-ada', 'jumlah_bibit' => 'banyak',
        ])->assertSessionHasErrors(['gambar', 'jumlah_bibit']);
    }

    public function test_galeri_publik_menyembunyikan_foto_draf_dan_mengikuti_urutan(): void
    {
        Galeri::create(['gambar' => 'kabarPantai', 'kategori' => 'Pesisir', 'keterangan' => 'Kedua', 'urutan' => 2, 'diterbitkan' => true]);
        Galeri::create(['gambar' => 'kantorDesa', 'kategori' => 'Kantor Desa', 'keterangan' => 'Pertama', 'urutan' => 1, 'diterbitkan' => true]);
        Galeri::create(['gambar' => 'kabarUmkm', 'kategori' => 'UMKM', 'keterangan' => 'Draf', 'urutan' => 0, 'diterbitkan' => false]);

        $this->get(route('desa.galeri'))->assertInertia(fn ($page) => $page
            ->has('galeri', 2)
            ->where('galeri.0.caption', 'Pertama')
            ->where('galeri.1.caption', 'Kedua'));
    }

    public function test_seeder_mengisi_sambutan_dan_sejarah_pembentukan_desa(): void
    {
        $this->seed(KontenDesaSeeder::class);

        $this->get(route('desa.profil'))->assertInertia(fn ($page) => $page
            ->where('profil.sambutan.dataContoh', true)
            ->where('profil.sambutan.nama', null)
            ->where('profil.sejarahTimeline.0.date', '28 September 1983'));

        // Basis data lama: naskah kosong dan tanpa tonggak pembentukan.
        Pengaturan::simpan('sejarah_naskah', null);
        Pengaturan::simpan('sejarah_timeline', [['date' => '1 Januari 2026', 'title' => 'Rapat desa', 'source' => null]]);
        $this->seed(KontenDesaSeeder::class);

        $this->assertNotNull(Pengaturan::ambil('sejarah_naskah'));
        $this->assertCount(2, Pengaturan::ambil('sejarah_timeline'));
        $this->assertSame('28 September 1983', Pengaturan::ambil('sejarah_timeline')[0]['date']);
    }

    public function test_admin_menyimpan_profil_dan_tampil_di_halaman_publik(): void
    {
        $this->actingAs($this->admin());

        $this->put('/admin/profil', [
            'sambutan_naskah' => "Salam.\n\nTerima kasih.",
            'sambutan_nama' => '',
            'sambutan_data_contoh' => false,
            'visi' => 'Desa mandiri dan lestari.',
            'visi_data_contoh' => false,
            'misi' => "Misi satu.\nMisi dua.\n\n",
            'sejarah_naskah' => '',
            'sejarah_timeline' => "15 Agustus 2026 | Greener Day | TFI\n1 Januari 2026 | Rapat desa",
            'perangkat' => "Pimpinan | Kepala Desa | Budi\nPimpinan | Sekretaris Desa\nWilayah | Kepala Dusun",
            'jam_pelayanan' => 'Senin – Jumat | 08.00 – 15.00 WIB',
        ])->assertRedirect();

        $this->assertSame(['Misi satu.', 'Misi dua.'], Pengaturan::ambil('misi'));
        $this->assertNull(Pengaturan::ambil('sejarah_naskah'));
        $this->assertNull(Pengaturan::ambil('sambutan_nama'));
        $this->assertSame('TFI', Pengaturan::ambil('sejarah_timeline')[0]['source']);
        $this->assertNull(Pengaturan::ambil('sejarah_timeline')[1]['source']);

        $this->get(route('desa.profil'))->assertInertia(fn ($page) => $page
            ->where('profil.visi', 'Desa mandiri dan lestari.')
            ->where('profil.sambutan.naskah', "Salam.\n\nTerima kasih.")
            ->where('profil.sambutan.nama', null)
            ->where('profil.sambutan.dataContoh', false)
            ->where('profil.visiDataContoh', false)
            ->has('profil.perangkat', 2)
            ->where('profil.perangkat.0.title', 'Pimpinan')
            ->where('profil.perangkat.0.roles.0.nama', 'Budi')
            ->where('profil.perangkat.0.roles.1.nama', null));

        $this->get(route('home'))->assertInertia(fn ($page) => $page
            ->where('jamPelayanan.0.day', 'Senin – Jumat'));

        // Formulir admin menampilkan kembali isi yang tersimpan.
        $this->get('/admin/profil')->assertInertia(fn ($page) => $page
            ->where('profil.misi', "Misi satu.\nMisi dua.")
            ->where('profil.perangkat', "Pimpinan | Kepala Desa | Budi\nPimpinan | Sekretaris Desa\nWilayah | Kepala Dusun"));
    }

    public function test_baris_profil_yang_tidak_lengkap_ditolak(): void
    {
        $this->actingAs($this->admin());

        $this->put('/admin/profil', [
            'visi' => 'Visi.',
            'misi' => 'Misi.',
            'perangkat' => 'Kepala Desa',
            'jam_pelayanan' => 'Senin',
        ])->assertSessionHasErrors(['perangkat', 'jam_pelayanan']);
    }

    public function test_admin_menyimpan_kontak_dan_tampil_di_halaman_publik(): void
    {
        $this->actingAs($this->admin());

        $this->get('/admin/kontak')->assertInertia(fn ($page) => $page
            ->component('admin/kontak')
            ->where('kontak.alamat', KontenDesa::KONTAK_AWAL['alamat'])
            ->where('kontak.whatsapp', ''));

        $this->put('/admin/kontak', [
            'alamat' => 'Jl. Contoh No. 1, Mauk',
            'whatsapp' => '6281234567890',
            'email' => 'desa@example.test',
            'situs_resmi' => 'https://www.contoh-desa.test/beranda',
            'instagram' => '',
            'facebook' => 'https://facebook.com/contoh',
            'youtube' => '',
        ])->assertRedirect();

        $this->get(route('home'))->assertInertia(fn ($page) => $page
            ->where('kontak.address', 'Jl. Contoh No. 1, Mauk')
            ->where('kontak.whatsapp', '6281234567890')
            ->where('kontak.officialWebsiteLabel', 'contoh-desa.test')
            ->where('kontak.socials.0.href', null)
            ->where('kontak.socials.1.href', 'https://facebook.com/contoh'));

        // Mengosongkan situs resmi membuatnya hilang dari situs, bukan kembali ke bawaan.
        $this->put('/admin/kontak', [
            'alamat' => 'Jl. Contoh No. 1, Mauk',
            'situs_resmi' => '',
        ])->assertRedirect();

        $this->get(route('desa.kontak'))->assertInertia(fn ($page) => $page
            ->where('kontak.officialWebsite', null)
            ->where('kontak.whatsapp', null));
    }

    public function test_kontak_dengan_nomor_atau_tautan_tidak_valid_ditolak(): void
    {
        $this->actingAs($this->admin());

        $this->put('/admin/kontak', [
            'alamat' => 'Jl. Contoh',
            'whatsapp' => '+62 812 3456',
            'email' => 'bukan-email',
            'situs_resmi' => 'javascript:alert(1)',
            'instagram' => 'instagram.com/contoh',
        ])->assertSessionHasErrors(['whatsapp', 'email', 'situs_resmi', 'instagram']);

        $this->put('/admin/kontak', ['alamat' => ''])->assertSessionHasErrors('alamat');
    }

    public function test_kontak_tidak_dikirim_ke_halaman_admin(): void
    {
        $this->actingAs($this->admin());

        $this->get('/admin')->assertInertia(fn ($page) => $page->where('kontak', null));
    }

    public function test_seeder_konten_aman_dijalankan_berulang(): void
    {
        $this->seed(KontenDesaSeeder::class);
        $this->seed(KontenDesaSeeder::class);

        $this->assertSame(3, Berita::count());
        $this->assertSame(4, Agenda::count());
        $this->assertSame(12, Galeri::count());
        $this->assertNotEmpty(Pengaturan::ambil('misi'));

        $this->get(route('desa.profil'))->assertOk();
        $this->get(route('desa.galeri'))->assertOk();
    }
}
