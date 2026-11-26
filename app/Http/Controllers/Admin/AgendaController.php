<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\AgendaRequest;
use App\Models\Agenda;
use App\Support\KontenDesa;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class AgendaController extends Controller
{
    public function index(): Response
    {
        $daftar = Agenda::query()
            ->orderByDesc('tanggal')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Agenda $a) => [
                'id' => $a->id,
                'judul' => $a->judul,
                'kategori' => $a->kategori,
                'tanggal' => $a->tanggal->toDateString(),
                'tempat' => $a->tempat,
                'diterbitkan' => $a->diterbitkan,
                'dataContoh' => $a->data_contoh,
            ]);

        return Inertia::render('admin/agenda/index', ['daftar' => $daftar]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/agenda/form', [
            'agenda' => null,
            'kategori' => KontenDesa::KATEGORI_AGENDA,
        ]);
    }

    public function store(AgendaRequest $request): RedirectResponse
    {
        Agenda::create($request->validated());

        return to_route('admin.agenda.index')->with('pesan', 'Agenda disimpan.');
    }

    public function edit(Agenda $agenda): Response
    {
        return Inertia::render('admin/agenda/form', [
            'agenda' => [
                'id' => $agenda->id,
                'judul' => $agenda->judul,
                'tanggal' => $agenda->tanggal->toDateString(),
                'waktu' => $agenda->waktu,
                'tempat' => $agenda->tempat,
                'kategori' => $agenda->kategori,
                'gambar' => $agenda->gambar,
                'hasil' => $agenda->hasil,
                'sumber' => $agenda->sumber,
                'jejak_hijau' => $agenda->jejak_hijau,
                'jumlah_bibit' => $agenda->jumlah_bibit,
                'diterbitkan' => $agenda->diterbitkan,
                'data_contoh' => $agenda->data_contoh,
            ],
            'kategori' => KontenDesa::KATEGORI_AGENDA,
        ]);
    }

    public function update(AgendaRequest $request, Agenda $agenda): RedirectResponse
    {
        $agenda->update($request->validated());

        return to_route('admin.agenda.index')->with('pesan', 'Perubahan disimpan.');
    }

    public function destroy(Agenda $agenda): RedirectResponse
    {
        $agenda->delete();

        return to_route('admin.agenda.index')->with('pesan', 'Agenda dihapus.');
    }
}
