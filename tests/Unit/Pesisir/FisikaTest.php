<?php

namespace Tests\Unit\Pesisir;

use App\Services\Pesisir\AnalisisMelaut;
use App\Services\Pesisir\Fisika;
use PHPUnit\Framework\TestCase;

class FisikaTest extends TestCase
{
    public function test_panjang_gelombang_laut_dalam_dan_dangkal(): void
    {
        $this->assertEqualsWithDelta(156.1, Fisika::panjangLautDalam(10), 0.2);
        // Di perairan dangkal gelombang lebih pendek; T = 10 s, h = 10 m -> L ≈ 92 m (dispersi linear).
        $this->assertEqualsWithDelta(92.3, Fisika::panjangGelombang(10, 10), 1.6);
    }

    public function test_wave_setup_pantai_disipatif_stockdon(): void
    {
        $r = Fisika::waveSetup(1.0, 8.0, 0.005);

        $this->assertLessThan(0.3, $r['iribarren']);
        $this->assertEqualsWithDelta(0.016 * sqrt(1.0 * Fisika::panjangLautDalam(8.0)), $r['setup_m'], 1e-9);
    }

    public function test_wind_setup_hanya_untuk_angin_menuju_darat(): void
    {
        $this->assertGreaterThan(0, Fisika::windSetup(10, 0, 0, 8000, 5));
        $this->assertSame(0.0, Fisika::windSetup(10, 180, 0, 8000, 5));
    }

    public function test_batas_gelombang_jeong_im(): void
    {
        // Hs = sqrt(1 + 0,352 L) - 1: kapal 10 m ≈ 1,13 m, 24 m ≈ 2,07 m (Jeong & Im 2023).
        $this->assertEqualsWithDelta(1.13, AnalisisMelaut::batasGelombangPanjang(10), 0.01);
        $this->assertEqualsWithDelta(2.07, AnalisisMelaut::batasGelombangPanjang(24), 0.01);
    }
}
