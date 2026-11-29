<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProdukUmkmRequest;
use App\Models\Media;
use App\Models\ProdukUmkm;
use App\Support\KontenDesa;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ProdukUmkmController extends Controller
{
    public function index(): Response
    {
        // Pengajuan warga yang belum ditinjau tampil paling atas.
        $daftar = ProdukUmkm::query()
            ->orderByRaw('CASE WHEN diajukan_warga = 1 AND diterbitkan = 0 THEN 0 ELSE 1 END')
            ->orderBy('urutan')
            ->orderBy('id')
            ->get()
            ->map(fn (ProdukUmkm $p) => [
                'id' => $p->id,
                'nama' => $p->nama,
                'kategori' => $p->kategori,
                'usaha' => $p->usaha,
                'harga' => $p->harga,
                'satuanHarga' => $p->satuan_harga,
                'foto' => $p->media_id ? Media::url($p->media_id) : null,
                'gambar' => $p->media_id ? null : $p->gambar,
                'adaWhatsapp' => $p->whatsapp !== null,
                'urutan' => $p->urutan,
                'pengajuan' => $p->diajukan_warga ? ($p->pengaju_nama ?? 'warga') : null,
                'diterbitkan' => $p->diterbitkan,
                'dataContoh' => $p->data_contoh,
            ]);

        return Inertia::render('admin/produk-umkm/index', ['daftar' => $daftar]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/produk-umkm/form', [
            'produk' => null,
            'kategori' => KontenDesa::KATEGORI_PRODUK,
        ]);
    }

    public function store(ProdukUmkmRequest $request): RedirectResponse
    {
        ProdukUmkm::create($request->validated());

        return to_route('admin.produk-umkm.index')->with('pesan', 'Produk disimpan.');
    }

    public function edit(ProdukUmkm $produk_umkm): Response
    {
        return Inertia::render('admin/produk-umkm/form', [
            'produk' => [
                'id' => $produk_umkm->id,
                'nama' => $produk_umkm->nama,
                'kategori' => $produk_umkm->kategori,
                'usaha' => $produk_umkm->usaha,
                'harga' => $produk_umkm->harga,
                'satuan_harga' => $produk_umkm->satuan_harga,
                'deskripsi' => $produk_umkm->deskripsi,
                'media_id' => $produk_umkm->media_id,
                'gambar' => $produk_umkm->gambar,
                'whatsapp' => $produk_umkm->whatsapp,
                'urutan' => $produk_umkm->urutan,
                'diterbitkan' => $produk_umkm->diterbitkan,
                'data_contoh' => $produk_umkm->data_contoh,
            ],
            'kategori' => KontenDesa::KATEGORI_PRODUK,
            'pengajuan' => $produk_umkm->diajukan_warga ? [
                'nama' => $produk_umkm->pengaju_nama,
                'tanggal' => $produk_umkm->created_at?->timezone('Asia/Jakarta')->translatedFormat('j F Y, H.i'),
            ] : null,
        ]);
    }

    public function update(ProdukUmkmRequest $request, ProdukUmkm $produk_umkm): RedirectResponse
    {
        $produk_umkm->update($request->validated());

        return to_route('admin.produk-umkm.index')->with('pesan', 'Perubahan disimpan.');
    }

    public function destroy(ProdukUmkm $produk_umkm): RedirectResponse
    {
        $produk_umkm->delete();

        return to_route('admin.produk-umkm.index')->with('pesan', 'Produk dihapus.');
    }
}
