<?php

namespace App\Http\Controllers\Publik;

use App\Http\Controllers\Controller;
use App\Models\DestinasiWisata;
use App\Models\Kegiatan;
use App\Models\ProdukUmkm;
use Inertia\Inertia;
use Inertia\Response;

class BerandaController extends Controller
{
    /**
     * Beranda memuat cuplikan etalase UMKM, destinasi wisata, dan pembangunan desa (berjalan dan selesai) dari CMS.
     */
    public function __invoke(): Response
    {
        $produk = ProdukUmkm::query()->where('diterbitkan', true);
        $destinasi = DestinasiWisata::query()->where('diterbitkan', true);
        $pembangunan = fn (string $status) => Kegiatan::query()
            ->where('diterbitkan', true)
            ->where('status', $status);
        $terbaru = fn (string $status, string $kolom) => $pembangunan($status)
            ->with('foto')
            ->orderByDesc($kolom)
            ->orderByDesc('id')
            ->limit(3)
            ->get()
            ->map->toPublik()
            ->all();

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
            // Pembangunan yang sedang berjalan dan yang sudah selesai, masing-masing 3 terbaru.
            'pembangunan' => [
                'berjalan' => $terbaru('berjalan', 'mulai'),
                'selesai' => $terbaru('selesai', 'selesai'),
            ],
            'jumlahPembangunan' => [
                'berjalan' => $pembangunan('berjalan')->count(),
                'selesai' => $pembangunan('selesai')->count(),
            ],
        ]);
    }
}
