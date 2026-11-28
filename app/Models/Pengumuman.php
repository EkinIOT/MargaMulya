<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * Pengumuman resmi desa. Diisi lewat CMS di /admin.
 *
 * @property int $id
 * @property string $judul
 * @property string $isi
 * @property Carbon $tanggal
 * @property bool $penting
 * @property bool $popup
 * @property Carbon|null $tampil_mulai
 * @property Carbon|null $tampil_selesai
 * @property bool $diterbitkan
 * @property bool $data_contoh
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'judul',
    'isi',
    'tanggal',
    'penting',
    'popup',
    'tampil_mulai',
    'tampil_selesai',
    'diterbitkan',
    'data_contoh',
])]
class Pengumuman extends Model
{
    protected $table = 'pengumuman';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tanggal' => 'date',
            'penting' => 'boolean',
            'popup' => 'boolean',
            'tampil_mulai' => 'date',
            'tampil_selesai' => 'date',
            'diterbitkan' => 'boolean',
            'data_contoh' => 'boolean',
        ];
    }

    /**
     * Pengumuman yang boleh dilihat warga hari ini: terbit dan di dalam jendela tampil.
     *
     * @param  Builder<Pengumuman>  $query
     * @return Builder<Pengumuman>
     */
    public function scopeTampil(Builder $query): Builder
    {
        $hariIni = today();

        return $query
            ->where('diterbitkan', true)
            ->where(fn (Builder $q) => $q->whereNull('tampil_mulai')->orWhereDate('tampil_mulai', '<=', $hariIni))
            ->where(fn (Builder $q) => $q->whereNull('tampil_selesai')->orWhereDate('tampil_selesai', '>=', $hariIni));
    }

    /**
     * Bentuk yang dikirim ke halaman publik.
     *
     * @return array{id: string, date: string, title: string, body: string, important: bool, popup: bool, isSample: bool}
     */
    public function toPublik(): array
    {
        return [
            'id' => (string) $this->id,
            'date' => Carbon::parse($this->tanggal)->settings(['locale' => 'id'])->translatedFormat('j F Y'),
            'title' => $this->judul,
            'body' => $this->isi,
            'important' => $this->penting,
            'popup' => $this->popup,
            'isSample' => $this->data_contoh,
        ];
    }
}
