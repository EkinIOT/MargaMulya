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
        $this->assertSame('evakuasi', OsmDesa::kategori(['emergency' => 'assembly_point']));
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

    public function test_poligon_ditutup_dan_disederhanakan(): void
    {
        $geom = [];

        for ($i = 0; $i < 100; $i++) {
            $geom[] = ['lat' => -6.05 + $i * 0.00001, 'lon' => 106.51 + ($i % 7) * 0.00001];
        }

        $geom[] = $geom[0];
        $p = OsmDesa::poligon(['type' => 'way', 'id' => 1, 'geometry' => $geom]);

        $this->assertCount(OsmDesa::MAKS_TITIK_ZONA, $p);
        $this->assertSame([-6.05, 106.51], $p[0]);
    }

    public function test_poligon_relation_memakai_outer_terbesar(): void
    {
        $kotak = fn (float $d) => [
            ['lat' => 0.0, 'lon' => 0.0], ['lat' => $d, 'lon' => 0.0], ['lat' => $d, 'lon' => $d], ['lat' => 0.0, 'lon' => $d], ['lat' => 0.0, 'lon' => 0.0],
        ];
        $p = OsmDesa::poligon(['type' => 'relation', 'id' => 9, 'members' => [
            ['role' => 'outer', 'geometry' => array_slice($kotak(1.0), 0, 4)],
            ['role' => 'inner', 'geometry' => $kotak(0.5)],
            ['role' => 'outer', 'geometry' => $kotak(2.0)],
        ]]);

        $this->assertCount(4, $p);
        $this->assertSame([2.0, 2.0], $p[2]);
    }

    public function test_jarak_ke_garis_pantai(): void
    {
        // Garis pantai lurus timur-barat di lintang -6.04; titik 0.009 derajat di selatannya (±995 m).
        $d = OsmDesa::jarakKeGaris([-6.049, 106.51], [[[-6.04, 106.50], [-6.04, 106.52]]]);

        $this->assertSame(995, (int) round($d));
        $this->assertSame(null, OsmDesa::jarakKeGaris([-6.049, 106.51], []));
    }

    public function test_ambang_contoh_naik_menjauhi_pantai(): void
    {
        $this->assertSame(0.25, OsmDesa::ambangContoh(0));
        $this->assertSame(0.55, OsmDesa::ambangContoh(2));
    }
}
