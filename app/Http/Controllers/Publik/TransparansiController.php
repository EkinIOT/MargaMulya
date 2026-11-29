<?php

namespace App\Http\Controllers\Publik;

use App\Http\Controllers\Controller;
use App\Models\Kegiatan;
use App\Support\Apbdes;
use Inertia\Inertia;
use Inertia\Response;

class TransparansiController extends Controller
{
    /**
     * Halaman Transparansi: ringkasan APBDes dan kegiatan beserta bukti dokumentasinya.
     */
    public function __invoke(): Response
    {
        $kegiatan = Kegiatan::query()
            ->with('foto')
            ->where('diterbitkan', true)
            ->orderByDesc('mulai')
            ->orderByDesc('id')
            ->get()
            ->map->toPublik()
            ->all();

        return Inertia::render('desa/transparansi', ['kegiatan' => $kegiatan, 'apbdes' => Apbdes::publik()]);
    }
}
