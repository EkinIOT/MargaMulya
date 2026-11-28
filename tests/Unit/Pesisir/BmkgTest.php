<?php

namespace Tests\Unit\Pesisir;

use App\Services\Pesisir\BmkgMaritim;
use App\Services\Pesisir\Gempa;
use App\Services\Pesisir\Level;
use PHPUnit\Framework\TestCase;

class BmkgTest extends TestCase
{
    public function test_urai_autogempa(): void
    {
        $g = Gempa::urai(['Infogempa' => ['gempa' => [
            'Tanggal' => '29 Nov 2026', 'Jam' => '07:10:00 WIB', 'DateTime' => '2026-11-29T00:10:00+00:00',
            'Coordinates' => '-7.12,106.38', 'Magnitude' => '5.6', 'Kedalaman' => '10 km',
            'Wilayah' => '120 km BaratDaya KAB-SUKABUMI', 'Potensi' => 'Tidak berpotensi tsunami',
        ]]]);

        $this->assertSame(-7.12, $g['lat']);
        $this->assertSame(5.6, $g['magnitudo']);
        $this->assertFalse($g['tsunami']);
    }

    public function test_urai_prakiraan_maritim_toleran(): void
    {
        $p = BmkgMaritim::urai(['data' => [[
            'valid_from' => '2026-11-30 07:00', 'valid_to' => '2026-11-30 19:00', 'weather' => 'Berawan',
            'wave_cat' => 'Rendah', 'wave_desc' => '0.5 - 1.25 m', 'wind_speed_min' => 5, 'wind_speed_max' => 15,
        ]]], 'Asia/Jakarta');

        $this->assertSame('rendah', $p[0]['kategori']);
        $this->assertSame(1.25, $p[0]['gelombang_maks_m']);

        $n = BmkgMaritim::nilai($p, $p[0]['mulai'], $p[0]['selesai'], 15, 1.25, 0.95, 11);
        $this->assertSame(Level::WASPADA, $n['status']);
    }

    public function test_format_tak_dikenal_menjadi_null(): void
    {
        $this->assertNull(BmkgMaritim::urai(['foo' => 'bar'], 'Asia/Jakarta'));
    }
}
