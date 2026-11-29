<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\TitikPetaRequest;
use App\Models\TitikPeta;
use App\Support\KontenDesa;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class TitikPetaController extends Controller
{
    public function index(): Response
    {
        $daftar = TitikPeta::query()
            ->orderBy('kategori')
            ->orderBy('urutan')
            ->orderBy('id')
            ->get()
            ->map(fn (TitikPeta $t) => [
                'id' => $t->id,
                'nama' => $t->nama,
                'kategori' => KontenDesa::KATEGORI_TITIK_PETA[$t->kategori] ?? $t->kategori,
                'keterangan' => $t->keterangan,
                'alamat' => $t->alamat,
                'urutan' => $t->urutan,
                'diterbitkan' => $t->diterbitkan,
                'dataContoh' => $t->data_contoh,
            ]);

        return Inertia::render('admin/titik-peta/index', ['daftar' => $daftar]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/titik-peta/form', [
            'titik' => null,
            'kategori' => $this->kategori(),
        ]);
    }

    public function store(TitikPetaRequest $request): RedirectResponse
    {
        TitikPeta::create($request->validated());

        return to_route('admin.titik-peta.index')->with('pesan', 'Titik disimpan.');
    }

    public function edit(TitikPeta $titik_peta): Response
    {
        return Inertia::render('admin/titik-peta/form', [
            'titik' => [
                'id' => $titik_peta->id,
                'nama' => $titik_peta->nama,
                'kategori' => $titik_peta->kategori,
                'keterangan' => $titik_peta->keterangan,
                'alamat' => $titik_peta->alamat,
                'lintang' => $titik_peta->lintang,
                'bujur' => $titik_peta->bujur,
                'jam' => $titik_peta->jam,
                'urutan' => $titik_peta->urutan,
                'diterbitkan' => $titik_peta->diterbitkan,
                'data_contoh' => $titik_peta->data_contoh,
            ],
            'kategori' => $this->kategori(),
        ]);
    }

    public function update(TitikPetaRequest $request, TitikPeta $titik_peta): RedirectResponse
    {
        $titik_peta->update($request->validated());

        return to_route('admin.titik-peta.index')->with('pesan', 'Perubahan disimpan.');
    }

    public function destroy(TitikPeta $titik_peta): RedirectResponse
    {
        $titik_peta->delete();

        return to_route('admin.titik-peta.index')->with('pesan', 'Titik dihapus.');
    }

    /** @return list<array{value: string, label: string}> */
    private function kategori(): array
    {
        $hasil = [];

        foreach (KontenDesa::KATEGORI_TITIK_PETA as $kunci => $label) {
            $hasil[] = ['value' => $kunci, 'label' => $label];
        }

        return $hasil;
    }
}
