<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\PengumumanRequest;
use App\Models\Pengumuman;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PengumumanController extends Controller
{
    public function index(): Response
    {
        $daftar = Pengumuman::query()
            ->latest('tanggal')
            ->latest('id')
            ->get()
            ->map(fn (Pengumuman $p) => [
                'id' => $p->id,
                'judul' => $p->judul,
                'tanggal' => $p->tanggal->toDateString(),
                'penting' => $p->penting,
                'popup' => $p->popup,
                'diterbitkan' => $p->diterbitkan,
                'dataContoh' => $p->data_contoh,
                'tampilSekarang' => Pengumuman::tampil()->whereKey($p->id)->exists(),
            ]);

        return Inertia::render('admin/pengumuman/index', ['daftar' => $daftar]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/pengumuman/form', [
            'pengumuman' => null,
        ]);
    }

    public function store(PengumumanRequest $request): RedirectResponse
    {
        Pengumuman::create($request->validated());

        return to_route('admin.pengumuman.index')->with('pesan', 'Pengumuman disimpan.');
    }

    public function edit(Pengumuman $pengumuman): Response
    {
        return Inertia::render('admin/pengumuman/form', [
            'pengumuman' => [
                'id' => $pengumuman->id,
                'judul' => $pengumuman->judul,
                'isi' => $pengumuman->isi,
                'tanggal' => $pengumuman->tanggal->toDateString(),
                'penting' => $pengumuman->penting,
                'popup' => $pengumuman->popup,
                'tampil_mulai' => $pengumuman->tampil_mulai?->toDateString(),
                'tampil_selesai' => $pengumuman->tampil_selesai?->toDateString(),
                'diterbitkan' => $pengumuman->diterbitkan,
                'data_contoh' => $pengumuman->data_contoh,
            ],
        ]);
    }

    public function update(PengumumanRequest $request, Pengumuman $pengumuman): RedirectResponse
    {
        $pengumuman->update($request->validated());

        return to_route('admin.pengumuman.index')->with('pesan', 'Perubahan disimpan.');
    }

    public function destroy(Pengumuman $pengumuman): RedirectResponse
    {
        $pengumuman->delete();

        return to_route('admin.pengumuman.index')->with('pesan', 'Pengumuman dihapus.');
    }
}
