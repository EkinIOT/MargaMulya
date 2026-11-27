<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\DestinasiWisataRequest;
use App\Models\DestinasiWisata;
use App\Models\Media;
use App\Support\KontenDesa;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class DestinasiWisataController extends Controller
{
    public function index(): Response
    {
        $daftar = DestinasiWisata::query()
            ->orderBy('urutan')
            ->orderBy('id')
            ->get()
            ->map(fn (DestinasiWisata $d) => [
                'id' => $d->id,
                'nama' => $d->nama,
                'kategori' => $d->kategori,
                'ringkasan' => $d->ringkasan,
                'foto' => $d->media_id ? Media::url($d->media_id) : null,
                'gambar' => $d->media_id ? null : $d->gambar,
                'adaTitik' => $d->lintang !== null && $d->bujur !== null,
                'urutan' => $d->urutan,
                'diterbitkan' => $d->diterbitkan,
                'dataContoh' => $d->data_contoh,
            ]);

        return Inertia::render('admin/destinasi-wisata/index', ['daftar' => $daftar]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/destinasi-wisata/form', [
            'destinasi' => null,
            'kategori' => KontenDesa::KATEGORI_WISATA,
        ]);
    }

    public function store(DestinasiWisataRequest $request): RedirectResponse
    {
        DestinasiWisata::create($request->validated());

        return to_route('admin.destinasi-wisata.index')->with('pesan', 'Destinasi disimpan.');
    }

    public function edit(DestinasiWisata $destinasi_wisata): Response
    {
        return Inertia::render('admin/destinasi-wisata/form', [
            'destinasi' => [
                'id' => $destinasi_wisata->id,
                'nama' => $destinasi_wisata->nama,
                'kategori' => $destinasi_wisata->kategori,
                'ringkasan' => $destinasi_wisata->ringkasan,
                'deskripsi' => $destinasi_wisata->deskripsi,
                'media_id' => $destinasi_wisata->media_id,
                'gambar' => $destinasi_wisata->gambar,
                'alamat' => $destinasi_wisata->alamat,
                'lintang' => $destinasi_wisata->lintang,
                'bujur' => $destinasi_wisata->bujur,
                'tautan_peta' => $destinasi_wisata->tautan_peta,
                'jam_buka' => $destinasi_wisata->jam_buka,
                'tiket' => $destinasi_wisata->tiket,
                'fasilitas' => $destinasi_wisata->fasilitas,
                'aktivitas' => $destinasi_wisata->aktivitas,
                'petunjuk_arah' => $destinasi_wisata->petunjuk_arah,
                'urutan' => $destinasi_wisata->urutan,
                'diterbitkan' => $destinasi_wisata->diterbitkan,
                'data_contoh' => $destinasi_wisata->data_contoh,
            ],
            'kategori' => KontenDesa::KATEGORI_WISATA,
        ]);
    }

    public function update(DestinasiWisataRequest $request, DestinasiWisata $destinasi_wisata): RedirectResponse
    {
        $destinasi_wisata->update($request->validated());

        return to_route('admin.destinasi-wisata.index')->with('pesan', 'Perubahan disimpan.');
    }

    public function destroy(DestinasiWisata $destinasi_wisata): RedirectResponse
    {
        $destinasi_wisata->delete();

        return to_route('admin.destinasi-wisata.index')->with('pesan', 'Destinasi dihapus.');
    }
}
