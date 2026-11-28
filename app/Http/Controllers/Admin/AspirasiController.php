<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Aspirasi;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AspirasiController extends Controller
{
    public function index(Request $request): Response
    {
        $status = $request->query('status');

        $daftar = Aspirasi::query()
            ->when(in_array($status, Aspirasi::STATUS, true), fn ($q) => $q->where('status', $status))
            ->latest()
            ->paginate(15)
            ->withQueryString()
            ->through(fn (Aspirasi $a) => [
                'id' => $a->id,
                'nama' => $a->nama,
                'kontak' => $a->kontak,
                'kategori' => $a->kategori,
                'pesan' => $a->pesan,
                'status' => $a->status,
                'diterima' => $a->created_at ? Carbon::parse($a->created_at)->settings(['locale' => 'id'])->translatedFormat('j F Y, H.i') : null,
            ]);

        return Inertia::render('admin/aspirasi/index', [
            'daftar' => $daftar,
            'status' => in_array($status, Aspirasi::STATUS, true) ? $status : null,
        ]);
    }

    public function update(Request $request, Aspirasi $aspirasi): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(Aspirasi::STATUS)],
        ]);

        $aspirasi->forceFill($data)->save();

        return back();
    }
}
