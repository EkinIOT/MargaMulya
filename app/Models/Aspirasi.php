<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * Aspirasi warga atau pengunjung yang dikirim lewat halaman Kontak.
 *
 * @property int $id
 * @property string|null $nama
 * @property string|null $kontak
 * @property string $kategori
 * @property string $pesan
 * @property string $status
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable(['nama', 'kontak', 'kategori', 'pesan'])]
class Aspirasi extends Model
{
    public const KATEGORI = [
        'Usulan untuk desa',
        'Laporan lingkungan',
        'Pertanyaan',
        'Lainnya',
    ];

    /** Urutan alur penanganan. */
    public const STATUS = ['baru', 'ditinjau', 'selesai'];

    protected $table = 'aspirasi';
}
