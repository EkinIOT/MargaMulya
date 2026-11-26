<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * Foto unggahan admin. Isinya disimpan sebagai base64 di kolom `isi`.
 *
 * @property int $id
 * @property string $nama
 * @property string $mime
 * @property int $ukuran
 * @property string $isi
 */
#[Fillable(['nama', 'mime', 'ukuran', 'isi'])]
class Media extends Model
{
    protected $table = 'media';

    /** Jenis berkas yang boleh diunggah. SVG sengaja tidak termasuk. */
    public const MIME = ['image/jpeg', 'image/png', 'image/webp'];

    public static function url(int $id): string
    {
        return '/media/'.$id;
    }
}
