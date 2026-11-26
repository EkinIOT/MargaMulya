<?php

namespace App\Http\Controllers\Publik;

use App\Http\Controllers\Controller;
use App\Models\Galeri;
use Inertia\Inertia;
use Inertia\Response;

class GaleriController extends Controller
{
    /**
     * Halaman Galeri. Hanya foto yang diterbitkan, urut sesuai pengaturan admin.
     */
    public function __invoke(): Response
    {
        return Inertia::render('desa/galeri', [
            'galeri' => Galeri::query()
                ->where('diterbitkan', true)
                ->orderBy('urutan')
                ->orderBy('id')
                ->get()
                ->map->toPublik()
                ->all(),
        ]);
    }
}
