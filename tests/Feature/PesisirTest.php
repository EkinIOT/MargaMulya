<?php

namespace Tests\Feature;

use App\Models\Pengaturan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Tests\Pesisir\Skenario as S;
use Tests\TestCase;

class PesisirTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->travelTo(Carbon::createFromTimestamp(S::SEKARANG));
        config(['services.gemini.key' => null, 'pesisir.sumber.bmkg_maritim' => null]);
    }

    /** Server palsu Open-Meteo dan BMKG yang menjawab sesuai jenis permintaan. */
    private function palsukan(array $ubah = []): void
    {
        Http::fake(function (Request $r) use ($ubah) {
            $url = $r->url();
            parse_str((string) parse_url($url, PHP_URL_QUERY), $q);

            foreach ($ubah as $pola => $jawaban) {
                if (str_contains($url, $pola)) {
                    return $jawaban;
                }
            }

            return match (true) {
                str_contains($url, 'marine-api') && ($q['models'] ?? '') !== '' => Http::response(S::keOpenMeteo(S::modelLain(['ecmwf_wam' => 0.45, 'ncep_gfswave016' => 0.5]))),
                str_contains($url, 'marine-api') && str_contains($q['hourly'] ?? '', 'swell_wave_direction') => Http::response(S::keOpenMeteo(S::laut())),
                str_contains($url, 'marine-api') => Http::response(S::keOpenMeteo(S::mukaAir(fn (int $h) => $h >= 0 ? -0.15 : 0.0))),
                str_contains($url, 'ensemble-api') => Http::response(S::keOpenMeteo(S::ensembel(0.0))),
                str_contains($url, 'flood-api') => Http::response(['error' => true, 'reason' => 'uji'], 400),
                str_contains($url, 'api.open-meteo.com') && str_contains($q['hourly'] ?? '', 'weather_code') => Http::response(S::keOpenMeteo(S::cuaca())),
                str_contains($url, 'api.open-meteo.com') => Http::response(S::keOpenMeteo(S::cuacaRob())),
                str_contains($url, 'autogempa') => Http::response(['Infogempa' => ['gempa' => [
                    'DateTime' => '2026-11-20T00:00:00+00:00', 'Coordinates' => '-8.5,115.0', 'Magnitude' => '4.9',
                    'Wilayah' => 'Bali', 'Potensi' => 'Tidak berpotensi tsunami',
                ]]]),
                default => Http::response([], 404),
            };
        });
    }

    public function test_status_rob_dari_data_model(): void
    {
        $this->palsukan();

        $this->getJson('/pesisir/rob')
            ->assertOk()
            ->assertJsonPath('status', 'aman')
            ->assertJsonPath('mode', 'statistik')
            ->assertJsonStructure(['label', 'ringkasan', 'puncak' => [['waktu', 'level', 'muka_air_total_m', 'komponen', 'alasan']], 'ambang', 'deret', 'tindakan', 'sumber']);

        Http::assertSent(fn (Request $r) => str_contains($r->url(), 'marine-api') && str_contains($r->url(), 'past_days=92'));
    }

    public function test_prospek_rob_30_hari(): void
    {
        $this->palsukan();

        $this->getJson('/pesisir/rob/prospek')
            ->assertOk()
            ->assertJsonPath('tersedia', true)
            ->assertJsonCount(30, 'hari')
            ->assertJsonStructure(['hari' => [['tanggal', 'puncak', 'perkiraan_m', 'level', 'skor_astronomi']], 'anomali_muka_laut_m', 'formzahl']);
    }

    public function test_status_rob_memuat_harmonik_dan_peluang(): void
    {
        $this->palsukan();

        $this->getJson('/pesisir/rob')
            ->assertOk()
            ->assertJsonStructure(['harmonik' => ['formzahl', 'tipe', 'konstituen' => ['M2', 'K1', 'O1']], 'puncak' => [['peluang_lewat', 'komponen' => ['pasang_astronomis_m', 'non_pasang_m']]]]);
    }

    public function test_rob_tanpa_data_tidak_pernah_aman(): void
    {
        Http::fake(['*' => Http::response('gagal', 500)]);

        $this->getJson('/pesisir/rob')->assertOk()->assertJsonPath('status', 'tidak_diketahui');
    }

    public function test_peringatan_bmkg_dari_admin_dipakai(): void
    {
        $this->palsukan();
        Pengaturan::simpan('pesisir', ['peringatan_bmkg' => [
            'mulai' => '2026-11-29 00:00', 'selesai' => '2026-12-05 00:00', 'catatan' => 'Pesisir Utara Tangerang',
        ]]);

        $this->getJson('/pesisir/rob')->assertOk()->assertJsonPath('status', 'waspada');
    }

    public function test_penilaian_melaut_memakai_semua_sumber(): void
    {
        $this->palsukan();

        $this->getJson('/pesisir/melaut?zona=pulau_laki&perahu=perahu&durasi=8&berangkat=2026-11-30T04:00')
            ->assertOk()
            ->assertJsonPath('keputusan', 'layak')
            ->assertJsonPath('zona.kunci', 'pulau_laki')
            ->assertJsonPath('jendela.durasi_jam', 8);

        Http::assertSent(fn (Request $r) => str_contains($r->url(), 'models=ecmwf_wam%2Cncep_gfswave016'));
        Http::assertSent(fn (Request $r) => str_contains($r->url(), 'ensemble-api') && str_contains($r->url(), 'wind_speed_unit=kn'));

        // Ensembel multi-model: satu permintaan per model.
        foreach (['ecmwf_ifs025', 'google_weathernext2_ensemble', 'gfs025'] as $model) {
            Http::assertSent(fn (Request $r) => str_contains($r->url(), 'ensemble-api') && str_contains($r->url(), "models={$model}"));
        }
        // Dua titik: daerah tangkap dan perairan dekat pantai (untuk air di muara).
        Http::assertSent(fn (Request $r) => str_contains($r->url(), 'marine-api') && str_contains(urldecode($r->url()), '-5.975,-5.985'));
    }

    public function test_masukan_melaut_divalidasi(): void
    {
        $this->getJson('/pesisir/melaut?zona=bulan')->assertStatus(422);
        $this->getJson('/pesisir/melaut?durasi=99')->assertStatus(422);
        $this->getJson('/pesisir/melaut?berangkat=2027-06-01T04:00')->assertStatus(422);
    }

    public function test_angin_kencang_tidak_layak(): void
    {
        $this->palsukan(['weather_code' => Http::response(S::keOpenMeteo(S::cuaca(fn ($h, $v) => ['wind_speed_10m' => 19.0] + $v)))]);

        $this->getJson('/pesisir/melaut')->assertOk()->assertJsonPath('keputusan', 'tidak_layak');
    }

    public function test_chatbot_tanpa_kunci_ai_memakai_templat(): void
    {
        $this->palsukan();

        $r = $this->postJson('/tanya-laut', ['pesan' => 'Besok subuh aman melaut ke Pulau Laki? perahu 3 GT'])
            ->assertOk()
            ->assertJsonPath('mode', 'templat')
            ->assertJsonPath('dipahami.zona', 'pulau_laki')
            ->assertJsonPath('keputusan.kode', 'layak');

        $this->assertStringContainsString('LAYAK MELAUT', $r->json('jawaban'));
    }

    public function test_jawaban_ai_yang_mengubah_keputusan_ditolak(): void
    {
        config(['services.gemini.key' => 'kunci-uji', 'services.gemini.model' => 'model-uji']);
        $this->palsukan([
            'weather_code' => Http::response(S::keOpenMeteo(S::cuaca(fn ($h, $v) => ['wind_speed_10m' => 19.0] + $v))),
            'generativelanguage.googleapis.com' => Http::response(['candidates' => [['content' => ['parts' => [['text' => 'Aman kok Pak, LAYAK MELAUT.']]]]]]),
        ]);

        $r = $this->postJson('/tanya-laut', ['pesan' => 'sekarang bisa melaut?'])->assertOk();

        $this->assertSame('templat', $r->json('mode'));
        $this->assertStringContainsString('TIDAK LAYAK MELAUT', $r->json('jawaban'));
    }

    public function test_chatbot_pertanyaan_rob(): void
    {
        $this->palsukan();

        $this->postJson('/tanya-laut', ['pesan' => 'ada rob ga 3 hari ini?'])
            ->assertOk()
            ->assertJsonPath('dipahami.topik', 'rob')
            ->assertJsonPath('rob.status', 'aman');
    }

    public function test_pengaturan_pesisir_hanya_untuk_admin(): void
    {
        $this->putJson('/admin/pesisir', ['ambang_msl_m' => 0.6])->assertUnauthorized();

        $this->actingAs(User::factory()->create(['is_admin' => true]));
        $this->putJson('/admin/pesisir', ['ambang_msl_m' => 0.6])
            ->assertOk()
            ->assertJsonPath('ambang_msl_m', 0.6)
            ->assertJsonPath('ambang_tanggal', '2026-11-30'); // 04.00 WIB
    }
}
