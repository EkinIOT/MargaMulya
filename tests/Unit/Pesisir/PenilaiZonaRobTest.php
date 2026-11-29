<?php

namespace Tests\Unit\Pesisir;

use App\Services\Pesisir\Level;
use App\Services\Pesisir\PenilaiZonaRob as P;
use PHPUnit\Framework\TestCase;

class PenilaiZonaRobTest extends TestCase
{
    /** Pita 0,10 m, σ 0,15 m, peluang waspada 20%: sama dengan config('pesisir.rob'). */
    private function nilai(?float $ambang, float $twl, string $desa = Level::AMAN): array
    {
        return P::nilai($ambang, $twl, 0.15, 0.10, 0.20, $desa);
    }

    public function test_zona_tanpa_ambang_belum_dinilai_bukan_aman(): void
    {
        $r = $this->nilai(null, 0.10);

        $this->assertSame(P::BELUM, $r['status']);
        $this->assertSame(null, $r['selisih_cm']);
    }

    public function test_air_jauh_di_bawah_ambang_aman(): void
    {
        $r = $this->nilai(1.00, 0.55);

        $this->assertSame(P::AMAN, $r['status']);
        $this->assertSame(-45, $r['selisih_cm']);
    }

    public function test_dalam_pita_di_bawah_ambang_hati_hati(): void
    {
        $this->assertSame(P::HATI_HATI, $this->nilai(1.00, 0.92)['status']);
    }

    public function test_peluang_melewati_ambang_cukup_besar_hati_hati(): void
    {
        // 0,12 m di bawah ambang (di luar pita) tetapi peluang melewati ±21%.
        $r = $this->nilai(1.00, 0.88);

        $this->assertSame(P::HATI_HATI, $r['status']);
    }

    public function test_air_sampai_ambang_bahaya(): void
    {
        $this->assertSame(P::BAHAYA, $this->nilai(0.80, 0.80)['status']);
        $this->assertSame(P::BAHAYA, $this->nilai(0.80, 1.05)['status']);
    }

    public function test_status_desa_tidak_aman_menaikkan_zona_aman(): void
    {
        $r = $this->nilai(1.00, 0.55, Level::WASPADA);

        $this->assertSame(P::HATI_HATI, $r['status']);
        $this->assertStringContainsString('waspada', $r['alasan']);
    }

    public function test_status_desa_tidak_menurunkan_zona_bahaya(): void
    {
        $this->assertSame(P::BAHAYA, $this->nilai(0.80, 0.90, Level::AMAN)['status']);
    }

    public function test_alasan_menyebut_selisih_dan_ambang(): void
    {
        $r = $this->nilai(0.80, 0.90);

        $this->assertStringContainsString('10 cm di atas ambang', $r['alasan']);
        $this->assertStringContainsString('0,80', $r['alasan']);
    }
}
