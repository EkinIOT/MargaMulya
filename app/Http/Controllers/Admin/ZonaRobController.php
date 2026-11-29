<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ZonaRobRequest;
use App\Models\ZonaRob;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ZonaRobController extends Controller
{
    public function index(): Response
    {
        $daftar = ZonaRob::query()
            ->orderBy('urutan')
            ->orderBy('id')
            ->get()
            ->map(fn (ZonaRob $z) => [
                'id' => $z->id,
                'nama' => $z->nama,
                'keterangan' => $z->keterangan,
                'ambang' => $z->ambang(),
                'dasar' => $z->dasar_ambang,
                'urutan' => $z->urutan,
                'diterbitkan' => $z->diterbitkan,
                'dataContoh' => $z->data_contoh,
            ]);

        return Inertia::render('admin/zona-rob/index', ['daftar' => $daftar]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/zona-rob/form', [
            'zona' => null,
            'pusat' => $this->pusat(),
        ]);
    }

    public function store(ZonaRobRequest $request): RedirectResponse
    {
        ZonaRob::create($request->validated());

        return to_route('admin.zona-rob.index')->with('pesan', 'Zona disimpan.');
    }

    public function edit(ZonaRob $zona_rob): Response
    {
        return Inertia::render('admin/zona-rob/form', [
            'zona' => [
                'id' => $zona_rob->id,
                'nama' => $zona_rob->nama,
                'keterangan' => $zona_rob->keterangan,
                'poligon' => $zona_rob->poligon,
                'ambang_msl_m' => $zona_rob->ambang(),
                'dasar_ambang' => $zona_rob->dasar_ambang,
                'urutan' => $zona_rob->urutan,
                'diterbitkan' => $zona_rob->diterbitkan,
                'data_contoh' => $zona_rob->data_contoh,
            ],
            'pusat' => $this->pusat(),
        ]);
    }

    public function update(ZonaRobRequest $request, ZonaRob $zona_rob): RedirectResponse
    {
        $zona_rob->update($request->validated());

        return to_route('admin.zona-rob.index')->with('pesan', 'Perubahan disimpan.');
    }

    public function destroy(ZonaRob $zona_rob): RedirectResponse
    {
        $zona_rob->delete();

        return to_route('admin.zona-rob.index')->with('pesan', 'Zona dihapus.');
    }

    /** Titik awal peta gambar: perkiraan pusat desa dari config (bukan data zona). */
    private function pusat(): array
    {
        return [(float) config('pesisir.desa.lat'), (float) config('pesisir.desa.lon')];
    }
}
