<?php

namespace App\Http\Controllers\Publik;

use App\Http\Controllers\Controller;
use App\Models\DestinasiWisata;
use Inertia\Inertia;
use Inertia\Response;

class WisataController extends Controller
{
    /**
     * Halaman Wisata Desa. Hanya destinasi yang diterbitkan, urut sesuai pengaturan admin.
     */
    public function __invoke(): Response
    {
        return Inertia::render('desa/wisata', [
            'destinasi' => DestinasiWisata::query()
                ->where('diterbitkan', true)
                ->orderBy('urutan')
                ->orderBy('id')
                ->get()
                ->map->toPublik()
                ->all(),
        ]);
    }
}
