<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\GaleriRequest;
use App\Models\Galeri;
use App\Support\KontenDesa;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class GaleriController extends Controller
{
    public function index(): Response
    {
        $daftar = Galeri::query()
            ->orderBy('urutan')
            ->orderBy('id')
            ->get()
            ->map(fn (Galeri $g) => [
                'id' => $g->id,
                'media_id' => $g->media_id,
                'gambar' => $g->gambar,
                'kategori' => $g->kategori,
                'keterangan' => $g->keterangan,
                'urutan' => $g->urutan,
                'diterbitkan' => $g->diterbitkan,
            ]);

        return Inertia::render('admin/galeri/index', ['daftar' => $daftar]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/galeri/form', [
            'foto' => null,
            'kategori' => KontenDesa::KATEGORI_GALERI,
        ]);
    }

    public function store(GaleriRequest $request): RedirectResponse
    {
        Galeri::create($request->validated());

        return to_route('admin.galeri.index')->with('pesan', 'Foto disimpan.');
    }

    public function edit(Galeri $galeri): Response
    {
        return Inertia::render('admin/galeri/form', [
            'foto' => [
                'id' => $galeri->id,
                'media_id' => $galeri->media_id,
                'gambar' => $galeri->gambar,
                'kategori' => $galeri->kategori,
                'keterangan' => $galeri->keterangan,
                'urutan' => $galeri->urutan,
                'diterbitkan' => $galeri->diterbitkan,
            ],
            'kategori' => KontenDesa::KATEGORI_GALERI,
        ]);
    }

    public function update(GaleriRequest $request, Galeri $galeri): RedirectResponse
    {
        $galeri->update($request->validated());

        return to_route('admin.galeri.index')->with('pesan', 'Perubahan disimpan.');
    }

    public function destroy(Galeri $galeri): RedirectResponse
    {
        $galeri->delete();

        return to_route('admin.galeri.index')->with('pesan', 'Foto dihapus.');
    }
}
