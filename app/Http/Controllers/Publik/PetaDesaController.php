<?php

namespace App\Http\Controllers\Publik;

use App\Http\Controllers\Controller;
use App\Models\DestinasiWisata;
use App\Models\TitikPeta;
use App\Models\ZonaRob;
use App\Support\KontenDesa;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class PetaDesaController extends Controller
{
    /**
     * Peta Desa: titik darat (UMKM, fasilitas, ATM, evakuasi, dan lainnya), destinasi wisata yang
     * sudah bertitik, dan zona rawan rob. Status rob per zona dimuat di browser dari /pesisir/zona-rob.
     */
    public function __invoke(): Response
    {
        $titik = [];
        $zona = [];

        try {
            if (Schema::hasTable('titik_peta')) {
                $titik = TitikPeta::query()
                    ->where('diterbitkan', true)
                    ->orderBy('kategori')
                    ->orderBy('urutan')
                    ->orderBy('id')
                    ->get()
                    ->map->toPublik()
                    ->all();
            }

            if (Schema::hasTable('zona_rob')) {
                $zona = ZonaRob::query()
                    ->where('diterbitkan', true)
                    ->orderBy('urutan')
                    ->orderBy('id')
                    ->get()
                    ->map->toPublik()
                    ->all();
            }
        } catch (Throwable) {
            // Basis data belum dimigrasi: peta tetap tampil tanpa titik.
        }

        // Wisata tidak diisi dua kali: titiknya diambil dari destinasi yang sudah diberi koordinat.
        $wisata = DestinasiWisata::query()
            ->where('diterbitkan', true)
            ->whereNotNull('lintang')
            ->whereNotNull('bujur')
            ->orderBy('urutan')
            ->orderBy('id')
            ->get()
            ->map(fn (DestinasiWisata $d) => [
                'id' => 'wisata-'.$d->id,
                'name' => $d->nama,
                'category' => 'wisata',
                'categoryLabel' => 'Wisata',
                'note' => $d->ringkasan,
                'address' => $d->alamat,
                'hours' => $d->jam_buka,
                'lat' => (float) $d->lintang,
                'lng' => (float) $d->bujur,
                'isSample' => $d->data_contoh,
            ])
            ->all();

        $kategori = [['key' => 'wisata', 'label' => 'Wisata']];

        foreach (KontenDesa::KATEGORI_TITIK_PETA as $kunci => $label) {
            $kategori[] = ['key' => $kunci, 'label' => $label];
        }

        return Inertia::render('desa/peta-desa', [
            'titik' => array_merge($wisata, $titik),
            'zona' => $zona,
            'kategori' => $kategori,
            'pusat' => [(float) config('pesisir.desa.lat'), (float) config('pesisir.desa.lon')],
        ]);
    }
}
