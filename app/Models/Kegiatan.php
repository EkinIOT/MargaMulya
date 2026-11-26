<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * Kegiatan atau belanja desa beserta bukti dokumentasinya.
 *
 * @property int $id
 * @property string $judul
 * @property string $bidang
 * @property string|null $lokasi
 * @property string|null $deskripsi
 * @property string|null $sumber_dana
 * @property int $anggaran
 * @property int $realisasi
 * @property string $status
 * @property Carbon|null $mulai
 * @property Carbon|null $selesai
 * @property bool $diterbitkan
 * @property bool $data_contoh
 */
#[Fillable(['judul', 'bidang', 'lokasi', 'deskripsi', 'sumber_dana', 'anggaran', 'realisasi', 'status', 'mulai', 'selesai', 'diterbitkan', 'data_contoh'])]
class Kegiatan extends Model
{
    protected $table = 'kegiatan';

    public const STATUS = ['direncanakan', 'berjalan', 'selesai'];

    public const TAHAP = ['sebelum', 'proses', 'sesudah'];

    /** Bidang belanja menurut Permendagri 20/2018, sama dengan rincian Belanja di APBDes. */
    public const BIDANG = [
        'Penyelenggaraan Pemerintahan Desa',
        'Pelaksanaan Pembangunan Desa',
        'Pembinaan Kemasyarakatan',
        'Pemberdayaan Masyarakat',
        'Penanggulangan Bencana, Darurat, dan Mendesak',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'anggaran' => 'integer',
            'realisasi' => 'integer',
            'mulai' => 'date',
            'selesai' => 'date',
            'diterbitkan' => 'boolean',
            'data_contoh' => 'boolean',
        ];
    }

    /**
     * @return HasMany<KegiatanFoto, $this>
     */
    public function foto(): HasMany
    {
        return $this->hasMany(KegiatanFoto::class)->orderBy('urutan')->orderBy('id');
    }

    /**
     * @return array<string, mixed>
     */
    public function toPublik(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->judul,
            'field' => $this->bidang,
            'place' => $this->lokasi,
            'description' => $this->deskripsi,
            'fundSource' => $this->sumber_dana,
            'budget' => $this->anggaran,
            'spent' => $this->realisasi,
            'status' => $this->status,
            'start' => $this->mulai?->toDateString(),
            'end' => $this->selesai?->toDateString(),
            'isSample' => $this->data_contoh,
            'photos' => $this->foto->map->toPublik()->all(),
        ];
    }
}
