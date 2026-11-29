<?php

namespace Tests\Unit\Pesisir;

use App\Services\Pesisir\AnalisisMelaut;
use App\Services\Pesisir\Level;
use PHPUnit\Framework\TestCase;
use Tests\Pesisir\Skenario as S;

class AnalisisMelautTest extends TestCase
{
    private function nilai(array $data, string $perahu = 'perahu', int $durasi = 8): array
    {
        $cfg = S::config();
        $k = $cfg['melaut'] + ['zona_waktu' => 'Asia/Jakarta'];

        return AnalisisMelaut::jalankan($k, $k['perahu'][$perahu] + ['kunci' => $perahu], $k['zona']['pesisir'] + ['kunci' => 'pesisir'], $data + [
            'cuaca' => S::cuaca(), 'laut' => S::laut(), 'gempa' => null, 'bmkg_maritim' => null,
            'mulai' => S::SEKARANG, 'durasi_jam' => $durasi, 'sekarang' => S::SEKARANG, 'desa' => $cfg['desa'],
        ]);
    }

    private function indikator(array $r, string $kunci): ?array
    {
        foreach ($r['indikator'] as $i) {
            if ($i['kunci'] === $kunci) {
                return $i;
            }
        }

        return null;
    }

    public function test_laut_tenang_layak(): void
    {
        $r = $this->nilai([]);

        $this->assertSame(Level::LAYAK, $r['keputusan']);
        $this->assertSame([], $r['data_kurang']);
    }

    public function test_angin_di_atas_batas_bmkg_tidak_layak(): void
    {
        $r = $this->nilai(['cuaca' => S::cuaca(fn ($h, $v) => ['wind_speed_10m' => 18.0] + $v)]);

        $this->assertSame(Level::TIDAK_LAYAK, $r['keputusan']);
        $this->assertStringContainsString('TIDAK LAYAK', $r['ringkasan']);
    }

    public function test_gelombang_satu_meter_tergantung_ukuran_perahu(): void
    {
        $laut = S::laut(fn ($h, $v) => ['wave_height' => 1.1, 'wave_period' => 8.0] + $v);

        // Perahu 8 m: 1,1 m di atas batas Jeong & Im (0,95 m) -> hati-hati; kapal 16 m: masih layak (batas waspada 1,2 m).
        $this->assertSame(Level::HATI_HATI, $this->nilai(['laut' => $laut])['keputusan']);
        $this->assertSame(Level::LAYAK, $this->nilai(['laut' => $laut], 'kapal_sedang')['keputusan']);
    }

    public function test_badai_petir_di_tengah_jendela(): void
    {
        $r = $this->nilai(['cuaca' => S::cuaca(fn ($h, $v) => ['weather_code' => $h === 5 ? 95.0 : 1.0] + $v)]);

        $this->assertSame(Level::TIDAK_LAYAK, $r['keputusan']);
        $this->assertSame('09.00', $this->indikator($r, 'petir')['jam'] ?? null);
    }

    public function test_tanpa_data_gelombang_tidak_pernah_layak(): void
    {
        $r = $this->nilai(['laut' => null]);

        $this->assertSame(Level::HATI_HATI, $r['keputusan']);
        $this->assertContains('data gelombang tidak terbaca', $r['data_kurang']);
    }

    public function test_tanpa_data_sama_sekali_belum_bisa_dinilai(): void
    {
        $this->assertSame(Level::TIDAK_DIKETAHUI, $this->nilai(['laut' => null, 'cuaca' => null])['keputusan']);
    }

    public function test_peluang_ensembel(): void
    {
        $this->assertSame(Level::HATI_HATI, $this->nilai(['ensembel' => S::ensembel(0.3)])['keputusan']);
        $this->assertSame(Level::TIDAK_LAYAK, $this->nilai(['ensembel' => S::ensembel(0.6)])['keputusan']);
    }

    public function test_model_gelombang_tertinggi_yang_dipakai(): void
    {
        $r = $this->nilai(['laut_model_lain' => S::modelLain(['ecmwf_wam' => 0.45, 'ncep_gfswave016' => 1.4])]);

        $this->assertSame(Level::TIDAK_LAYAK, $r['keputusan']);
        $this->assertSame(Level::WASPADA, $this->indikator($r, 'model')['status']);
    }

    public function test_memburuk_di_tengah_jalan_memberi_jam_pulang_dan_jam_tenang(): void
    {
        $r = $this->nilai(['cuaca' => S::cuaca(fn ($h, $v) => ['wind_speed_10m' => $h >= 6 && $h < 30 ? 20.0 : 6.0] + $v)]);

        $this->assertSame(Level::TIDAK_LAYAK, $r['keputusan']);
        $this->assertNotNull($r['saran']['pulang_sebelum'] ?? null);
        $this->assertNotNull($r['saran']['berangkat_tenang'] ?? null);
    }

    public function test_ensembel_multi_model_berbobot_sama(): void
    {
        $satu = $this->nilai(['ensembel' => ['ecmwf_ifs025' => S::ensembel(0.6), 'google_weathernext2_ensemble' => S::ensembel(0.0), 'gfs025' => S::ensembel(0.0)]]);
        $semua = $this->nilai(['ensembel' => ['ecmwf_ifs025' => S::ensembel(0.6), 'google_weathernext2_ensemble' => S::ensembel(0.6), 'gfs025' => S::ensembel(0.6)]]);

        $this->assertSame(Level::HATI_HATI, $satu['keputusan']);
        $this->assertSame(Level::TIDAK_LAYAK, $semua['keputusan']);
        $this->assertCount(3, $this->indikator($semua, 'ensembel')['model']);
    }

    public function test_ombak_lebih_tinggi_dari_lebar_perahu(): void
    {
        $r = $this->nilai(['laut' => S::laut(fn ($h, $v) => ['wave_height' => 0.9, 'wave_period' => 3.5] + $v)]);

        $this->assertSame(Level::WASPADA, $this->indikator($r, 'ombak_lebar')['status']);
        $this->assertSame(Level::OK, $this->indikator($this->nilai([]), 'ombak_lebar')['status']);
    }

    public function test_ombak_dari_belakang_saat_pulang_imo(): void
    {
        $r = $this->nilai(['laut' => S::laut(fn ($h, $v) => ['wave_height' => 1.0, 'wave_period' => 6.0, 'wave_direction' => 0.0] + $v)]);
        $i = $this->indikator($r, 'buritan');

        // Perahu 8 m: 1,8 x √8 = 5,1 knot; kecepatan jelajah 7 knot melewatinya.
        $this->assertSame(Level::WASPADA, $i['status']);
        $this->assertEqualsWithDelta(5.1, $i['nilai'], 0.1);
    }

    public function test_tsunami_tidak_layak(): void
    {
        $r = $this->nilai(['gempa' => ['waktu_unix' => S::SEKARANG - 600, 'magnitudo' => 7.1, 'lat' => -7.5, 'lon' => 106.0,
            'wilayah' => 'Selatan Jawa', 'potensi' => 'Berpotensi tsunami', 'tsunami' => true]]);

        $this->assertSame(Level::TIDAK_LAYAK, $r['keputusan']);
    }
}
