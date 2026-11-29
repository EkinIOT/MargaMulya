<?php

namespace Database\Seeders;

use App\Models\TitikPeta;
use App\Models\ZonaRob;
use Illuminate\Database\Seeder;

/**
 * Data Contoh untuk memperagakan Peta Desa dan layer Rawan Rob. TIDAK dijalankan oleh
 * DatabaseSeeder. Lokasi dan ambang di sini hanya contoh bentuk data, bukan hasil pengukuran:
 * semuanya bertanda Data Contoh dan harus diganti Pemerintah Desa lewat /admin.
 *
 *   php artisan db:seed --class=PetaContohSeeder
 */
class PetaContohSeeder extends Seeder
{
    public function run(): void
    {
        // Posisi relatif terhadap perkiraan pusat desa di config/pesisir.php (bukan koordinat lapangan).
        $lat = (float) config('pesisir.desa.lat');
        $lon = (float) config('pesisir.desa.lon');
        $d = 0.0009; // ±100 m

        $titik = [
            ['Balai Desa Marga Mulya (contoh)', 'fasum', 0, 0],
            ['Titik kumpul evakuasi A (contoh)', 'evakuasi', 3, 2],
            ['Tambatan perahu nelayan (contoh)', 'tambatan', -3, 6],
            ['ATM terdekat (contoh)', 'keuangan', 2, -3],
            ['Warung usaha warga (contoh)', 'umkm', -2, -2],
        ];

        foreach ($titik as $i => [$nama, $kategori, $dy, $dx]) {
            TitikPeta::firstOrCreate(['nama' => $nama], [
                'kategori' => $kategori,
                'keterangan' => 'Data Contoh untuk memperagakan peta. Lokasi bukan data lapangan.',
                'lintang' => round($lat + $dy * $d, 7),
                'bujur' => round($lon + $dx * $d, 7),
                'urutan' => $i,
                'diterbitkan' => true,
                'data_contoh' => true,
            ]);
        }

        $zona = [
            ['Zona contoh 1 (dekat pantai)', 0.55, 4, 4],
            ['Zona contoh 2 (permukiman tengah)', 0.75, 0, 0],
            ['Zona contoh 3 (lebih tinggi)', 1.05, -4, -4],
            ['Zona contoh 4 (belum dinilai)', null, 4, -4],
        ];

        foreach ($zona as $i => [$nama, $ambang, $dy, $dx]) {
            ZonaRob::firstOrCreate(['nama' => $nama], [
                'keterangan' => 'Data Contoh untuk memperagakan peta. Bentuk dan ambang zona bukan hasil pengukuran.',
                'poligon' => [
                    [round($lat + ($dy + 1.6) * $d, 7), round($lon + ($dx - 1.6) * $d, 7)],
                    [round($lat + ($dy + 1.6) * $d, 7), round($lon + ($dx + 1.6) * $d, 7)],
                    [round($lat + ($dy - 1.6) * $d, 7), round($lon + ($dx + 1.6) * $d, 7)],
                    [round($lat + ($dy - 1.6) * $d, 7), round($lon + ($dx - 1.6) * $d, 7)],
                ],
                'ambang_msl_m' => $ambang,
                'dasar_ambang' => $ambang === null ? null : 'Angka contoh untuk peragaan, bukan hasil pengukuran atau catatan kejadian.',
                'urutan' => $i,
                'diterbitkan' => true,
                'data_contoh' => true,
            ]);
        }
    }
}
