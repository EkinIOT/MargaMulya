<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\BeritaRequest;
use App\Models\Berita;
use App\Support\KontenDesa;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class BeritaController extends Controller
{
    public function index(): Response
    {
        $daftar = Berita::query()
            ->latest('tanggal')
            ->latest('id')
            ->get()
            ->map(fn (Berita $b) => [
                'id' => $b->id,
                'judul' => $b->judul,
                'kategori' => $b->kategori,
                'tanggal' => $b->tanggal->toDateString(),
                'diterbitkan' => $b->diterbitkan,
                'dataContoh' => $b->data_contoh,
            ]);

        return Inertia::render('admin/berita/index', ['daftar' => $daftar]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/berita/form', [
            'berita' => null,
            'kategori' => KontenDesa::KATEGORI_BERITA,
        ]);
    }

    public function store(BeritaRequest $request): RedirectResponse
    {
        Berita::create($request->validated());

        return to_route('admin.berita.index')->with('pesan', 'Berita disimpan.');
    }

    public function edit(Berita $berita): Response
    {
        return Inertia::render('admin/berita/form', [
            'berita' => [
                'id' => $berita->id,
                'judul' => $berita->judul,
                'kategori' => $berita->kategori,
                'tanggal' => $berita->tanggal->toDateString(),
                'ringkasan' => $berita->ringkasan,
                'isi' => $berita->isi,
                'sumber' => $berita->sumber,
                'gambar' => $berita->gambar,
                'diterbitkan' => $berita->diterbitkan,
                'data_contoh' => $berita->data_contoh,
            ],
            'kategori' => KontenDesa::KATEGORI_BERITA,
        ]);
    }

    public function update(BeritaRequest $request, Berita $berita): RedirectResponse
    {
        $berita->update($request->validated());

        return to_route('admin.berita.index')->with('pesan', 'Perubahan disimpan.');
    }

    public function destroy(Berita $berita): RedirectResponse
    {
        $berita->delete();

        return to_route('admin.berita.index')->with('pesan', 'Berita dihapus.');
    }
}
