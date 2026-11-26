<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Media;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MediaController extends Controller
{
    /**
     * Terima satu foto (sudah dikecilkan di browser) dan kembalikan id serta alamatnya.
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'berkas' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
        ], [
            'berkas.required' => 'Pilih foto dulu.',
            'berkas.mimes' => 'Foto harus berformat JPG, PNG, atau WebP.',
            'berkas.max' => 'Ukuran foto maksimal 3 MB.',
            'berkas.uploaded' => 'Foto gagal diunggah. Coba foto yang lebih kecil.',
        ]);

        $berkas = $request->file('berkas');
        $mime = (string) $berkas->getMimeType();

        abort_unless(in_array($mime, Media::MIME, true), 422, 'Foto harus berformat JPG, PNG, atau WebP.');

        $media = Media::create([
            'nama' => mb_substr($berkas->getClientOriginalName(), 0, 150),
            'mime' => $mime,
            'ukuran' => (int) $berkas->getSize(),
            'isi' => base64_encode((string) file_get_contents($berkas->getRealPath())),
        ]);

        return response()->json(['id' => $media->id, 'url' => Media::url($media->id)], 201);
    }
}
