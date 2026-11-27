<?php

namespace App\Http\Controllers\Publik;

use App\Http\Controllers\Controller;
use App\Models\DestinasiWisata;
use App\Models\ProdukUmkm;
use Inertia\Inertia;
use Inertia\Response;

class BerandaController extends Controller
{
    /**
     * Beranda memuat cuplikan etalase UMKM dan destinasi wisata dari CMS.
     */
    public function __invoke(): Response
    {
        $produk = ProdukUmkm::query()->where('diterbitkan', true);
        $destinasi = DestinasiWisata::query()->where('diterbitkan', true);

        return Inertia::render('home', [
            'produk' => (clone $produk)
                ->orderByDesc('unggulan')
                ->orderBy('urutan')
                ->orderBy('id')
                ->limit(3)
                ->get()
                ->map->toPublik()
                ->all(),
            'jumlahProduk' => (clone $produk)->count(),
            'destinasi' => (clone $destinasi)
                ->orderBy('urutan')
                ->orderBy('id')
                ->limit(3)
                ->get()
                ->map->toPublik()
                ->all(),
            'jumlahDestinasi' => (clone $destinasi)->count(),
        ]);
    }
}
