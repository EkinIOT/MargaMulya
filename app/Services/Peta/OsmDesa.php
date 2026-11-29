<?php

namespace App\Services\Peta;

/**
 * Mengubah data OpenStreetMap (hasil Overpass API) menjadi titik dan zona Peta Desa.
 * Semua fungsi di sini murni (tanpa jaringan dan basis data) supaya bisa diuji.
 */
class OsmDesa
{
    public const ATRIBUSI = 'Sumber: © kontributor OpenStreetMap (ODbL). Periksa kembali di lapangan.';

    /** Jumlah titik maksimal batas zona (sama dengan batas formulir admin). */
    public const MAKS_TITIK_ZONA = 60;

    /**
     * Kategori Peta Desa untuk satu objek OSM, atau null bila tidak dipakai.
     *
     * @param  array<string, string>  $tag
     */
    public static function kategori(array $tag): ?string
    {
        $amenity = $tag['amenity'] ?? null;

        return match (true) {
            ($tag['emergency'] ?? null) === 'assembly_point' => 'evakuasi',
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
            ($tag['emergency'] ?? '') === 'assembly_point' => 'Titik kumpul',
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

    /**
     * Garis batas dari elemen Overpass (`out geom`): way langsung, relation memakai outer terbesar.
     *
     * @param  array<string, mixed>  $el
     * @return list<array{0: float, 1: float}>
     */
    public static function poligon(array $el): array
    {
        $geom = $el['geometry'] ?? null;

        if ($geom === null && ($el['type'] ?? '') === 'relation') {
            foreach ($el['members'] ?? [] as $m) {
                if (($m['role'] ?? '') === 'outer' && count($m['geometry'] ?? []) > count($geom ?? [])) {
                    $geom = $m['geometry'];
                }
            }
        }

        $titik = [];

        foreach ($geom ?? [] as $g) {
            if (isset($g['lat'], $g['lon'])) {
                $titik[] = [round((float) $g['lat'], 7), round((float) $g['lon'], 7)];
            }
        }

        // Titik terakhir way tertutup sama dengan titik pertama; Leaflet menutup sendiri.
        if (count($titik) > 1 && $titik[0] === $titik[count($titik) - 1]) {
            array_pop($titik);
        }

        return count($titik) >= 3 ? self::sederhanakan($titik) : [];
    }

    /**
     * Kurangi jumlah titik batas sampai paling banyak $maks dengan mengambil titik berjarak sama.
     *
     * @param  list<array{0: float, 1: float}>  $titik
     * @return list<array{0: float, 1: float}>
     */
    public static function sederhanakan(array $titik, int $maks = self::MAKS_TITIK_ZONA): array
    {
        $n = count($titik);

        if ($n <= $maks) {
            return $titik;
        }

        $hasil = [];

        for ($i = 0; $i < $maks; $i++) {
            $hasil[] = $titik[(int) floor($i * $n / $maks)];
        }

        return $hasil;
    }

    /**
     * @param  list<array{0: float, 1: float}>  $poligon
     * @return array{0: float, 1: float}
     */
    public static function pusat(array $poligon): array
    {
        $n = max(1, count($poligon));

        return [
            array_sum(array_column($poligon, 0)) / $n,
            array_sum(array_column($poligon, 1)) / $n,
        ];
    }

    /**
     * Jarak terdekat (meter) dari satu titik ke kumpulan garis (mis. garis pantai), memakai
     * proyeksi datar lokal. Cukup teliti untuk jarak beberapa kilometer.
     *
     * @param  array{0: float, 1: float}  $p
     * @param  list<list<array{0: float, 1: float}>>  $garis
     */
    public static function jarakKeGaris(array $p, array $garis): ?float
    {
        $kx = 111320 * cos(deg2rad($p[0]));
        $ky = 110540;
        $terdekat = null;

        foreach ($garis as $g) {
            for ($i = 0; $i + 1 < count($g); $i++) {
                $ax = ($g[$i][1] - $p[1]) * $kx;
                $ay = ($g[$i][0] - $p[0]) * $ky;
                $bx = ($g[$i + 1][1] - $p[1]) * $kx;
                $by = ($g[$i + 1][0] - $p[0]) * $ky;
                $dx = $bx - $ax;
                $dy = $by - $ay;
                $len = $dx * $dx + $dy * $dy;
                $t = $len > 0 ? max(0, min(1, -($ax * $dx + $ay * $dy) / $len)) : 0;
                $d = hypot($ax + $t * $dx, $ay + $t * $dy);
                $terdekat = $terdekat === null ? $d : min($terdekat, $d);
            }
        }

        return $terdekat;
    }

    /**
     * Ambang CONTOH untuk peragaan warna: zona paling dekat pantai paling rendah. Bukan hasil
     * pengukuran; selalu disimpan dengan tanda Data Contoh dan harus diganti data lapangan.
     */
    public static function ambangContoh(int $peringkat): float
    {
        return round(0.25 + 0.15 * $peringkat, 2);
    }
}
