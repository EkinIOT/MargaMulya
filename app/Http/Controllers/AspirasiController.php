<?php

namespace App\Http\Controllers;

use App\Http\Requests\AspirasiRequest;
use App\Models\Aspirasi;
use Illuminate\Http\RedirectResponse;

class AspirasiController extends Controller
{
    /**
     * Simpan aspirasi dari formulir di halaman Kontak.
     */
    public function store(AspirasiRequest $request): RedirectResponse
    {
        // Bot yang mengisi kolom jebakan dianggap berhasil tanpa disimpan.
        if (filled($request->input('website'))) {
            return back();
        }

        Aspirasi::create($request->safe()->only(['nama', 'kontak', 'kategori', 'pesan']));

        return back();
    }
}
