<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $judul
 * @property Carbon $tanggal
 * @property string|null $waktu
 * @property string $tempat
 * @property string $kategori
 * @property string|null $gambar
 * @property string|null $hasil
 * @property string|null $sumber
 * @property bool $jejak_hijau
 * @property int|null $jumlah_bibit
 * @property bool $diterbitkan
 * @property bool $data_contoh
 */
#[Fillable(['judul', 'tanggal', 'waktu', 'tempat', 'kategori', 'gambar', 'hasil', 'sumber', 'jejak_hijau', 'jumlah_bibit', 'diterbitkan', 'data_contoh'])]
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
            'jejak_hijau' => 'boolean',
            'jumlah_bibit' => 'integer',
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
            'image' => $this->gambar,
            'result' => $this->hasil,
            'source' => $this->sumber,
            'greenTrail' => $this->jejak_hijau,
            'seedlings' => $this->jumlah_bibit,
            'isSample' => $this->data_contoh,
        ];
    }
}
