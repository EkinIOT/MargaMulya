<?php

namespace Tests\Feature;

use App\Models\DestinasiWisata;
use App\Models\TitikPeta;
use App\Models\User;
use App\Models\ZonaRob;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Pesisir\Skenario as S;
use Tests\TestCase;

class PetaDesaTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->travelTo(Carbon::createFromTimestamp(S::SEKARANG));
        config(['services.gemini.key' => null, 'pesisir.sumber.bmkg_maritim' => null]);
    }

    private function admin(): User
    {
        return User::factory()->create(['is_admin' => true]);
    }

    /** Server palsu Open-Meteo: sama dengan PesisirTest, hanya yang dibutuhkan rob. */
    private function palsukan(): void
    {
        Http::fake(function (Request $r) {
            $url = $r->url();
            parse_str((string) parse_url($url, PHP_URL_QUERY), $q);

            return match (true) {
                str_contains($url, 'marine-api') => Http::response(S::keOpenMeteo(S::mukaAir(fn (int $h) => $h >= 0 ? -0.15 : 0.0))),
                str_contains($url, 'flood-api') => Http::response(['error' => true, 'reason' => 'uji'], 400),
                str_contains($url, 'api.open-meteo.com') => Http::response(S::keOpenMeteo(S::cuacaRob())),
                default => Http::response([], 404),
            };
        });
    }

    private function zona(array $ubah = []): ZonaRob
    {
        return ZonaRob::create(array_merge([
            'nama' => 'RW 03',
            'poligon' => [[-6.03, 106.52], [-6.03, 106.521], [-6.031, 106.521]],
            'ambang_msl_m' => null,
            'dasar_ambang' => null,
            'urutan' => 1,
            'diterbitkan' => true,
            'data_contoh' => false,
        ], $ubah));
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

    public function test_halaman_peta_desa_memuat_titik_zona_dan_wisata_bertitik(): void
    {
        TitikPeta::create(['nama' => 'ATM A', 'kategori' => 'keuangan', 'lintang' => '-6.03', 'bujur' => '106.52', 'diterbitkan' => true]);
        TitikPeta::create(['nama' => 'Disembunyikan', 'kategori' => 'fasum', 'lintang' => '-6.03', 'bujur' => '106.52', 'diterbitkan' => false]);
        DestinasiWisata::create(['nama' => 'Dengan titik', 'kategori' => 'Pantai', 'ringkasan' => 'r', 'deskripsi' => 'd', 'gambar' => 'kabarPantai', 'lintang' => '-6.0', 'bujur' => '106.5', 'diterbitkan' => true]);
        DestinasiWisata::create(['nama' => 'Tanpa titik', 'kategori' => 'Pantai', 'ringkasan' => 'r', 'deskripsi' => 'd', 'gambar' => 'kabarPantai', 'diterbitkan' => true]);
        $this->zona();

        $this->get('/peta-desa')
            ->assertOk()
            ->assertInertia(fn (Assert $p) => $p
                ->component('desa/peta-desa')
                ->has('titik', 2)
                ->where('titik.0.category', 'wisata')
                ->where('titik.1.name', 'ATM A')
                ->has('zona', 1)
                ->where('zona.0.threshold', null)
                ->has('kategori', 9));
    }

    public function test_peta_desa_tanpa_data_tidak_error(): void
    {
        $this->get('/peta-desa')->assertOk()->assertInertia(fn (Assert $p) => $p->has('titik', 0)->has('zona', 0));
    }

    public function test_admin_menyimpan_titik_dengan_koma_desimal(): void
    {
        $this->actingAs($this->admin())->post('/admin/titik-peta', $this->titik())->assertRedirect('/admin/titik-peta');

        $this->assertSame('-6.0301', (string) (float) TitikPeta::first()->lintang);
    }

    public function test_titik_menolak_kategori_asing_dan_lintang_bujur_tertukar(): void
    {
        $admin = $this->admin();

        $this->actingAs($admin)->post('/admin/titik-peta', $this->titik(['kategori' => 'lain']))->assertSessionHasErrors('kategori');
        $this->actingAs($admin)->post('/admin/titik-peta', $this->titik(['lintang' => '106.5', 'bujur' => '-6.03']))->assertSessionHasErrors(['lintang', 'bujur']);
        $this->actingAs($admin)->post('/admin/titik-peta', $this->titik(['lintang' => '']))->assertSessionHasErrors('lintang');
        $this->assertSame(0, TitikPeta::count());
    }

    public function test_admin_menyimpan_zona_dari_json_batas(): void
    {
        $this->actingAs($this->admin())->post('/admin/zona-rob', [
            'nama' => 'RW 03', 'keterangan' => '',
            'poligon' => json_encode([[-6.03, 106.52], [-6.03, 106.521], [-6.031, 106.521]]),
            'ambang_msl_m' => '0,72', 'dasar_ambang' => 'Catatan RW 03, genangan 30 cm pada 12 Okt 2026.',
            'urutan' => 1, 'diterbitkan' => '1', 'data_contoh' => '0',
        ])->assertRedirect('/admin/zona-rob');

        $zona = ZonaRob::first();
        $this->assertCount(3, $zona->poligon);
        $this->assertSame(0.72, $zona->ambang());
    }

    public function test_zona_butuh_tiga_titik_dan_dasar_bila_ambang_diisi(): void
    {
        $admin = $this->admin();
        $dasar = ['nama' => 'RW 03', 'urutan' => 1, 'diterbitkan' => '1', 'data_contoh' => '1'];

        $this->actingAs($admin)->post('/admin/zona-rob', $dasar + ['poligon' => json_encode([[-6.03, 106.52], [-6.03, 106.521]])])
            ->assertSessionHasErrors('poligon');
        $this->actingAs($admin)->post('/admin/zona-rob', $dasar + ['poligon' => '[]'])->assertSessionHasErrors('poligon');
        $this->actingAs($admin)->post('/admin/zona-rob', $dasar + [
            'poligon' => json_encode([[-6.03, 106.52], [-6.03, 106.521], [-6.031, 106.521]]), 'ambang_msl_m' => '0.7',
        ])->assertSessionHasErrors('dasar_ambang');
        $this->assertSame(0, ZonaRob::count());
    }

    public function test_pengunjung_tidak_bisa_membuka_menu_admin_peta(): void
    {
        $this->get('/admin/titik-peta')->assertRedirect('/login');
        $this->get('/admin/zona-rob')->assertRedirect('/login');
        $this->actingAs(User::factory()->create(['is_admin' => false]))->get('/admin/zona-rob')->assertForbidden();
    }

    public function test_status_zona_mengikuti_ambang_dan_zona_tanpa_ambang_tidak_pernah_aman(): void
    {
        $this->palsukan();
        $rendah = $this->zona(['nama' => 'Rendah', 'ambang_msl_m' => -1.0, 'dasar_ambang' => 'uji']);
        $tinggi = $this->zona(['nama' => 'Tinggi', 'ambang_msl_m' => 4.0, 'dasar_ambang' => 'uji']);
        $kosong = $this->zona(['nama' => 'Tanpa ambang']);

        $r = $this->getJson('/pesisir/zona-rob')->assertOk()->assertJsonPath('tersedia', true)->json();
        $per = collect($r['zona'])->keyBy('id');

        $this->assertNotEmpty($r['puncak']);
        $this->assertSame(['bahaya'], array_values(array_unique($per[$rendah->id]['status'])));
        $this->assertSame(['aman'], array_values(array_unique($per[$tinggi->id]['status'])));
        $this->assertSame(['belum_dinilai'], array_values(array_unique($per[$kosong->id]['status'])));
        $this->assertCount(count($r['puncak']), $per[$rendah->id]['status']);
    }

    public function test_tanpa_data_laut_semua_zona_belum_dinilai(): void
    {
        Http::fake(['*' => Http::response('gagal', 500)]);
        $z = $this->zona(['ambang_msl_m' => 4.0, 'dasar_ambang' => 'uji']);

        $this->getJson('/pesisir/zona-rob')
            ->assertOk()
            ->assertJsonPath('tersedia', false)
            ->assertJsonPath('desa.status', 'tidak_diketahui')
            ->assertJsonCount(1, 'zona')
            ->assertJsonPath('zona.0.id', $z->id);
    }

    public function test_zona_disembunyikan_tidak_dinilai(): void
    {
        $this->palsukan();
        $this->zona(['diterbitkan' => false, 'ambang_msl_m' => 1.0, 'dasar_ambang' => 'uji']);

        $this->getJson('/pesisir/zona-rob')->assertOk()->assertJsonCount(0, 'zona');
    }
}
