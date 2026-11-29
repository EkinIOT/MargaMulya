<?php

namespace App\Services\Peta;

/**
 * Mengubah data OpenStreetMap (hasil Overpass API) menjadi titik peta wisata dan fasilitas.
 * Semua fungsi di sini murni (tanpa jaringan dan basis data) supaya bisa diuji.
 */
class OsmDesa
{
    public const ATRIBUSI = 'Sumber: © kontributor OpenStreetMap (ODbL). Periksa kembali di lapangan.';

    /**
     * Kategori Peta Desa untuk satu objek OSM, atau null bila tidak dipakai.
     *
     * @param  array<string, string>  $tag
     */
    public static function kategori(array $tag): ?string
    {
        $amenity = $tag['amenity'] ?? null;

        return match (true) {
            in_array($amenity, ['atm', 'bank', 'bureau_de_change'], true) => 'keuangan',
            in_array($amenity, ['school', 'kindergarten', 'college', 'university'], true) => 'pendidikan',
            in_array($amenity, ['clinic', 'doctors', 'hospital', 'pharmacy', 'dentist'], true),
            isset($tag['healthcare']) => 'kesehatan',
            $amenity === 'marketplace',
            in_array($tag['shop'] ?? null, ['supermarket', 'convenience', 'general', 'department_store', 'mall', 'wholesale'], true) => 'pasar',
            in_array($amenity, ['ferry_terminal'], true),
            ($tag['leisure'] ?? null) === 'slipway',
            ($tag['man_made'] ?? null) === 'pier',
            isset($tag['harbour']) => 'tambatan',
            in_array($amenity, ['townhall', 'community_centre', 'place_of_worship', 'police', 'post_office', 'fuel', 'toilets'], true),
            ($tag['office'] ?? null) === 'government' => 'fasum',
            isset($tag['shop']) || isset($tag['craft']) => 'umkm',
            default => null,
        };
    }

    /**
     * Nama tampil. Objek tanpa nama diberi nama jenisnya ("ATM BRI", "Masjid"), kecuali toko
     * dan usaha tanpa nama yang dilewati (null) karena tidak bisa dikenali warga.
     *
     * @param  array<string, string>  $tag
     */
    public static function nama(array $tag, string $kategori): ?string
    {
        $nama = trim($tag['name:id'] ?? $tag['name'] ?? '');

        if ($nama !== '') {
            return mb_substr($nama, 0, 120);
        }

        $merek = trim($tag['brand'] ?? $tag['operator'] ?? '');
        $amenity = $tag['amenity'] ?? '';

        $jenis = match (true) {
            $amenity === 'atm' => 'ATM',
            $amenity === 'bank' => 'Bank',
            $amenity === 'place_of_worship' => match ($tag['religion'] ?? '') {
                'muslim' => ($tag['building'] ?? '') === 'mosque' ? 'Masjid' : 'Musala',
                'christian' => 'Gereja',
                'buddhist' => 'Vihara',
                'hindu' => 'Pura',
                default => 'Tempat ibadah',
            },
            $amenity === 'school' => 'Sekolah',
            $amenity === 'kindergarten' => 'PAUD/TK',
            in_array($amenity, ['clinic', 'doctors'], true) => 'Klinik',
            $amenity === 'pharmacy' => 'Apotek',
            $amenity === 'marketplace' => 'Pasar',
            $amenity === 'fuel' => 'SPBU',
            $amenity === 'toilets' => 'Toilet umum',
            $amenity === 'post_office' => 'Kantor pos',
            $amenity === 'police' => 'Pos polisi',
            $amenity === 'townhall' => 'Kantor desa',
            ($tag['man_made'] ?? '') === 'pier',
            ($tag['leisure'] ?? '') === 'slipway',
            isset($tag['harbour']) => 'Tambatan perahu',
            in_array($kategori, ['pasar', 'umkm'], true) && $merek !== '' => $merek,
            default => null,
        };

        if ($jenis === null) {
            return null;
        }

        return $merek !== '' && $jenis !== $merek ? "{$jenis} {$merek}" : $jenis;
    }

    /**
     * @param  array<string, string>  $tag
     */
    public static function alamat(array $tag): ?string
    {
        if (! empty($tag['addr:full'])) {
            return mb_substr($tag['addr:full'], 0, 200);
        }

        $bagian = array_filter([
            trim(($tag['addr:street'] ?? '').' '.($tag['addr:housenumber'] ?? '')),
            $tag['addr:hamlet'] ?? null,
        ]);

        return $bagian === [] ? null : mb_substr(implode(', ', $bagian), 0, 200);
    }

    /**
     * @param  array<string, string>  $tag
     */
    public static function jam(array $tag): ?string
    {
        $jam = trim($tag['opening_hours'] ?? '');

        return match ($jam) {
            '' => null,
            '24/7' => '24 jam',
            default => mb_substr($jam, 0, 120),
        };
    }

    /**
     * Ubah satu elemen Overpass (`out tags center`) menjadi data titik, atau null bila dilewati.
     *
     * @param  array<string, mixed>  $el
     * @return array{osm_id: string, nama: string, kategori: string, alamat: ?string, jam: ?string, lintang: float, bujur: float}|null
     */
    public static function titik(array $el): ?array
    {
        $tag = $el['tags'] ?? [];
        $lat = $el['lat'] ?? $el['center']['lat'] ?? null;
        $lon = $el['lon'] ?? $el['center']['lon'] ?? null;

        if (! is_array($tag) || $lat === null || $lon === null) {
            return null;
        }

        $kategori = self::kategori($tag);
        $nama = $kategori === null ? null : self::nama($tag, $kategori);

        if ($kategori === null || $nama === null) {
            return null;
        }

        return [
            'osm_id' => $el['type'].'/'.$el['id'],
            'nama' => $nama,
            'kategori' => $kategori,
            'alamat' => self::alamat($tag),
            'jam' => self::jam($tag),
            'lintang' => round((float) $lat, 7),
            'bujur' => round((float) $lon, 7),
        ];
    }
}
