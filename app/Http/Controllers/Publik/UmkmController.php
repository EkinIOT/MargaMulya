<?php

namespace App\Http\Controllers\Publik;

use App\Http\Controllers\Controller;
use App\Models\ProdukUmkm;
use App\Support\KontenDesa;
use Inertia\Inertia;
use Inertia\Response;

class UmkmController extends Controller
{
    /**
     * Halaman UMKM Desa. Hanya produk yang diterbitkan, urut sesuai pengaturan admin
     * (produk unggulan tetap lebih dulu bila admin menandainya).
     */
    public function __invoke(): Response
    {
        return Inertia::render('desa/umkm', [
            'produk' => ProdukUmkm::query()
                ->where('diterbitkan', true)
                ->orderByDesc('unggulan')
                ->orderBy('urutan')
                ->orderBy('id')
                ->get()
                ->map->toPublik()
                ->all(),
            'kategoriProduk' => KontenDesa::KATEGORI_PRODUK,
        ]);
    }
}
