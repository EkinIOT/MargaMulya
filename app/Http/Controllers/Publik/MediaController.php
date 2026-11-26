<?php

namespace App\Http\Controllers\Publik;

use App\Http\Controllers\Controller;
use App\Models\Media;
use Symfony\Component\HttpFoundation\Response;

class MediaController extends Controller
{
    /**
     * Menyajikan foto unggahan. Isinya tidak pernah berubah untuk satu id, jadi boleh disimpan lama.
     */
    public function show(Media $media): Response
    {
        return response(base64_decode($media->isi, true) ?: '', 200, [
            'Content-Type' => $media->mime,
            'Cache-Control' => 'public, max-age=31536000, immutable',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }
}
