<?php

namespace Tests\Unit\Peta;

use App\Services\Peta\OsmDesa;
use PHPUnit\Framework\TestCase;

class OsmDesaTest extends TestCase
{
    public function test_kategori_dari_tag_osm(): void
    {
        $this->assertSame('keuangan', OsmDesa::kategori(['amenity' => 'atm']));
        $this->assertSame('pendidikan', OsmDesa::kategori(['amenity' => 'school']));
        $this->assertSame('kesehatan', OsmDesa::kategori(['healthcare' => 'midwife']));
        $this->assertSame('pasar', OsmDesa::kategori(['shop' => 'convenience']));
        $this->assertSame('umkm', OsmDesa::kategori(['shop' => 'bakery']));
        $this->assertSame('tambatan', OsmDesa::kategori(['man_made' => 'pier']));
        $this->assertSame('fasum', OsmDesa::kategori(['amenity' => 'place_of_worship']));
        $this->assertSame(null, OsmDesa::kategori(['emergency' => 'assembly_point']));
        $this->assertSame(null, OsmDesa::kategori(['highway' => 'residential']));
    }

    public function test_nama_tanpa_tag_name_diberi_jenis(): void
    {
        $this->assertSame('ATM BRI', OsmDesa::nama(['amenity' => 'atm', 'operator' => 'BRI'], 'keuangan'));
        $this->assertSame('Masjid', OsmDesa::nama(['amenity' => 'place_of_worship', 'religion' => 'muslim', 'building' => 'mosque'], 'fasum'));
        $this->assertSame('SDN Margamulya', OsmDesa::nama(['amenity' => 'school', 'name' => 'SDN Margamulya'], 'pendidikan'));
        // Toko tanpa nama dan merek tidak bisa dikenali warga: dilewati.
        $this->assertSame(null, OsmDesa::nama(['shop' => 'bakery'], 'umkm'));
    }

    public function test_titik_dari_elemen_way_memakai_center(): void
    {
        $t = OsmDesa::titik([
            'type' => 'way', 'id' => 42,
            'center' => ['lat' => -6.05, 'lon' => 106.51],
            'tags' => ['amenity' => 'bank', 'name' => 'BRI Unit Mauk', 'opening_hours' => '24/7'],
        ]);

        $this->assertSame('way/42', $t['osm_id']);
        $this->assertSame('keuangan', $t['kategori']);
        $this->assertSame('24 jam', $t['jam']);
        $this->assertSame(-6.05, $t['lintang']);
    }
}
