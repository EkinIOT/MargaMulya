<?php

namespace App\Http\Controllers\Publik;

use App\Http\Controllers\Controller;
use App\Models\DestinasiWisata;
use App\Models\ProdukUmkm;
use App\Support\KontenDesa;
use Inertia\Inertia;
use Inertia\Response;

class PotensiController extends Controller
{
    /**
     * Halaman UMKM dan Wisata. Hanya yang diterbitkan; produk unggulan lebih dulu, lalu urutan admin.
     */
    public function __invoke(): Response
    {
        return Inertia::render('desa/potensi', [
            'produk' => ProdukUmkm::query()
                ->where('diterbitkan', true)
                ->orderByDesc('unggulan')
                ->orderBy('urutan')
                ->orderBy('id')
                ->get()
                ->map->toPublik()
                ->all(),
            'destinasi' => DestinasiWisata::query()
                ->where('diterbitkan', true)
                ->orderBy('urutan')
                ->orderBy('id')
                ->get()
                ->map->toPublik()
                ->all(),
            'kategoriProduk' => KontenDesa::KATEGORI_PRODUK,
        ]);
    }
}
