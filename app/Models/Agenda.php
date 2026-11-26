<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $judul
 * @property Carbon $tanggal
 * @property string $waktu
 * @property string $tempat
 * @property string $kategori
 * @property bool $diterbitkan
 * @property bool $data_contoh
 */
#[Fillable(['judul', 'tanggal', 'waktu', 'tempat', 'kategori', 'diterbitkan', 'data_contoh'])]
class Agenda extends Model
{
    protected $table = 'agenda';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tanggal' => 'date',
            'diterbitkan' => 'boolean',
            'data_contoh' => 'boolean',
        ];
    }

    /**
     * Bentuk yang dikirim ke halaman publik.
     *
     * @return array<string, mixed>
     */
    public function toPublik(): array
    {
        return [
            'id' => (string) $this->id,
            'date' => $this->tanggal->toDateString(),
            'time' => $this->waktu,
            'title' => $this->judul,
            'place' => $this->tempat,
            'category' => $this->kategori,
            'isSample' => $this->data_contoh,
        ];
    }
}
