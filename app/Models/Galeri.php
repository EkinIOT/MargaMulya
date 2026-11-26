<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $gambar
 * @property string $kategori
 * @property string $keterangan
 * @property int $urutan
 * @property bool $diterbitkan
 */
#[Fillable(['gambar', 'kategori', 'keterangan', 'urutan', 'diterbitkan'])]
class Galeri extends Model
{
    protected $table = 'galeri';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'urutan' => 'integer',
            'diterbitkan' => 'boolean',
        ];
    }

    /**
     * Bentuk yang dikirim ke halaman publik.
     *
     * @return array{id: string, image: string, category: string, caption: string}
     */
    public function toPublik(): array
    {
        return [
            'id' => (string) $this->id,
            'image' => $this->gambar,
            'category' => $this->kategori,
            'caption' => $this->keterangan,
        ];
    }
}
