<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\KontakRequest;
use App\Models\Pengaturan;
use App\Support\KontenDesa;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class KontakController extends Controller
{
    public const KUNCI = ['alamat', 'whatsapp', 'email', 'situs_resmi', 'instagram', 'facebook', 'youtube'];

    public function edit(): Response
    {
        $data = array_merge(KontenDesa::KONTAK_AWAL, (array) Pengaturan::ambil('kontak', []));

        return Inertia::render('admin/kontak', [
            'kontak' => collect(self::KUNCI)->mapWithKeys(fn (string $kunci) => [$kunci => (string) ($data[$kunci] ?? '')])->all(),
        ]);
    }

    public function update(KontakRequest $request): RedirectResponse
    {
        $data = $request->validated();

        Pengaturan::simpan('kontak', collect(self::KUNCI)->mapWithKeys(
            fn (string $kunci) => [$kunci => filled($data[$kunci] ?? null) ? trim($data[$kunci]) : null],
        )->all());

        return back()->with('pesan', 'Kontak desa disimpan.');
    }
}
