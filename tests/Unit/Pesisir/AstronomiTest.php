<?php

namespace Tests\Unit\Pesisir;

use App\Services\Pesisir\Astronomi;
use PHPUnit\Framework\TestCase;

class AstronomiTest extends TestCase
{
    public function test_fase_cocok_dengan_gerhana_2026(): void
    {
        // Gerhana matahari cincin 17 Feb 2026 (bulan baru) dan gerhana bulan total 3 Mar 2026 (purnama).
        $baru = Astronomi::ringkasan(strtotime('2026-02-17 12:12 UTC'));
        $purnama = Astronomi::ringkasan(strtotime('2026-03-03 11:33 UTC'));

        $this->assertSame('Bulan baru', $baru['syzygy_terdekat']['jenis']);
        $this->assertLessThan(2 * 3600, abs($baru['syzygy_terdekat']['unix'] - strtotime('2026-02-17 12:12 UTC')));
        $this->assertSame('Purnama', $purnama['syzygy_terdekat']['jenis']);
        $this->assertLessThan(2 * 3600, abs($purnama['syzygy_terdekat']['unix'] - strtotime('2026-03-03 11:33 UTC')));
    }

    public function test_super_new_moon_14_juli_2026_sesuai_peringatan_bmkg(): void
    {
        $r = Astronomi::ringkasan(strtotime('2026-07-14 09:00 UTC'));

        $this->assertTrue($r['super']);
        $this->assertLessThan(362000, $r['jarak_bulan_km']);
        $this->assertGreaterThanOrEqual(2, Astronomi::skor($r, 2.68)['skor']);
    }

    public function test_deklinasi_bulan_2026_dekat_titik_henti_besar(): void
    {
        // 2024-2026 adalah periode major lunar standstill: deklinasi Bulan mencapai ±28,5 derajat.
        $r = Astronomi::ringkasan(strtotime('2026-11-29 00:00 UTC'));

        $this->assertGreaterThan(27.0, $r['deklinasi_bulan_maks']);
        $this->assertLessThan(29.0, $r['deklinasi_bulan_maks']);
    }
}
