<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $kegiatan_id
 * @property string $tahap
 * @property int|null $media_id
 * @property string|null $gambar
 * @property string|null $keterangan
 * @property Carbon|null $tanggal
 * @property int $urutan
 */
#[Fillable(['kegiatan_id', 'tahap', 'media_id', 'gambar', 'keterangan', 'tanggal', 'urutan'])]
class KegiatanFoto extends Model
{
    protected $table = 'kegiatan_foto';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['tanggal' => 'date', 'urutan' => 'integer'];
    }

    /**
     * @return BelongsTo<Kegiatan, $this>
     */
    public function kegiatan(): BelongsTo
    {
        return $this->belongsTo(Kegiatan::class);
    }

    /**
     * @return array{id: int, stage: string, src: string|null, imageKey: string|null, caption: string|null, date: string|null}
     */
    public function toPublik(): array
    {
        return [
            'id' => $this->id,
            'stage' => $this->tahap,
            'src' => $this->media_id ? Media::url($this->media_id) : null,
            'imageKey' => $this->media_id ? null : $this->gambar,
            'caption' => $this->keterangan,
            'date' => $this->tanggal?->toDateString(),
        ];
    }
}
