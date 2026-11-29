<?php

namespace App\Http\Controllers\Publik;

use App\Http\Controllers\Controller;
use App\Models\DestinasiWisata;
use App\Models\TitikPeta;
use App\Support\KontenDesa;
use App\Support\PusatPeta;
use Illuminate\Support\Facades\Schema;
use Inertia\Inertia;
use Inertia\Response;
use Throwable;

class WisataController extends Controller
{
    /**
     * Halaman Wisata Desa: destinasi yang diterbitkan, dan peta wisata yang juga memuat titik
     * fasilitas dari admin (ATM, masjid, sekolah, UMKM, dan lainnya).
     */
    public function __invoke(): Response
    {
        $kategori = [['key' => 'wisata', 'label' => 'Wisata']];

        foreach (KontenDesa::KATEGORI_TITIK_PETA as $kunci => $label) {
            $kategori[] = ['key' => $kunci, 'label' => $label];
        }

        return Inertia::render('desa/wisata', [
            'destinasi' => DestinasiWisata::query()
                ->where('diterbitkan', true)
                ->orderBy('urutan')
                ->orderBy('id')
                ->get()
                ->map->toPublik()
                ->all(),
            'titikPeta' => $this->titikPeta(),
            'kategoriPeta' => $kategori,
            'pusat' => PusatPeta::hitung(),
        ]);
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function titikPeta(): array
    {
        try {
            if (! Schema::hasTable('titik_peta')) {
                return [];
            }

            return TitikPeta::query()
                ->where('diterbitkan', true)
                ->whereIn('kategori', array_keys(KontenDesa::KATEGORI_TITIK_PETA))
                ->orderBy('kategori')
                ->orderBy('urutan')
                ->orderBy('id')
                ->get()
                ->map->toPublik()
                ->values()
                ->all();
        } catch (Throwable) {
            // Basis data belum dimigrasi: peta tetap tampil dengan destinasi saja.
            return [];
        }
    }
}
