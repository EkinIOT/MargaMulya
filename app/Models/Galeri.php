<?php

namespace App\Models;

use App\Models\Concerns\DicatatAktivitas;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property int|null $media_id
 * @property string|null $gambar
 * @property string $kategori
 * @property string $keterangan
 * @property int $urutan
 * @property bool $diterbitkan
 */
#[Fillable(['media_id', 'gambar', 'kategori', 'keterangan', 'urutan', 'diterbitkan'])]
class Galeri extends Model
{
    use DicatatAktivitas;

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
     * @return array{id: string, src: string|null, image: string|null, category: string, caption: string}
     */
    public function toPublik(): array
    {
        return [
            'id' => (string) $this->id,
            'src' => $this->media_id ? Media::url($this->media_id) : null,
            'image' => $this->media_id ? null : $this->gambar,
            'category' => $this->kategori,
            'caption' => $this->keterangan,
        ];
    }

    public function labelLog(): string
    {
        return 'Galeri: '.$this->keterangan;
    }
}
