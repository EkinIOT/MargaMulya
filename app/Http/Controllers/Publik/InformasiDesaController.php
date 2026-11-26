<?php

namespace App\Http\Controllers\Publik;

use App\Http\Controllers\Controller;
use App\Models\DataKelompok;
use Inertia\Inertia;
use Inertia\Response;

class InformasiDesaController extends Controller
{
    public function __invoke(): Response
    {
        $dataDesa = DataKelompok::query()
            ->with('baris')
            ->where('diterbitkan', true)
            ->orderBy('urutan')
            ->orderBy('id')
            ->get()
            ->filter(fn (DataKelompok $k) => $k->baris->isNotEmpty())
            ->map(fn (DataKelompok $k) => $k->toPublik())
            ->values();

        return Inertia::render('desa/informasi', ['dataDesa' => $dataDesa]);
    }
}
