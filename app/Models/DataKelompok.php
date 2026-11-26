<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Satu kelompok data desa, ditampilkan sebagai satu grafik di Informasi Desa.
 *
 * @property int $id
 * @property string $kategori
 * @property string $judul
 * @property string $satuan
 * @property int $urutan
 * @property bool $diterbitkan
 * @property bool $data_contoh
 */
#[Fillable(['kategori', 'judul', 'satuan', 'urutan', 'diterbitkan', 'data_contoh'])]
class DataKelompok extends Model
{
    protected $table = 'data_kelompok';

    /** Kategori awal mengikuti struktur data desa; admin bebas menambah kategori lain. */
    public const KATEGORI_USUL = [
        'A. Geografis',
        'B. Pemerintahan desa',
        'C. Kependudukan dan angkatan kerja',
        'E. Pendidikan',
    ];

    /** Data agama tidak ditampilkan karena aturan lomba melarang konten SARA. */
    public const POLA_DILARANG = '/\b(agama|islam|kristen|katolik|katholik|hindu|buddha|budha|konghucu)\b/i';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['diterbitkan' => 'boolean', 'data_contoh' => 'boolean'];
    }

    /**
     * @return HasMany<DataBaris, $this>
     */
    public function baris(): HasMany
    {
        return $this->hasMany(DataBaris::class, 'kelompok_id')->orderBy('urutan')->orderBy('id');
    }

    /**
     * @return array{id: int, category: string, title: string, unit: string, isSample: bool, rows: array<int, array{label: string, value: int|float}>}
     */
    public function toPublik(): array
    {
        return [
            'id' => $this->id,
            'category' => $this->kategori,
            'title' => $this->judul,
            'unit' => $this->satuan,
            'isSample' => $this->data_contoh,
            'rows' => $this->baris->map(fn (DataBaris $b) => [
                'label' => $b->label,
                'value' => $b->angka(),
            ])->all(),
        ];
    }
}
