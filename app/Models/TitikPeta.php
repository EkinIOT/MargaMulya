<?php

namespace App\Models;

use App\Support\KontenDesa;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string|null $osm_id
 * @property string $nama
 * @property string $kategori
 * @property string|null $keterangan
 * @property string|null $alamat
 * @property string $lintang
 * @property string $bujur
 * @property string|null $jam
 * @property int $urutan
 * @property bool $diterbitkan
 * @property bool $data_contoh
 */
#[Fillable(['osm_id', 'nama', 'kategori', 'keterangan', 'alamat', 'lintang', 'bujur', 'jam', 'urutan', 'diterbitkan', 'data_contoh'])]
class TitikPeta extends Model
{
    protected $table = 'titik_peta';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'urutan' => 'integer',
            'diterbitkan' => 'boolean',
            'data_contoh' => 'boolean',
        ];
    }

    /**
     * Bentuk yang dikirim ke Peta Desa.
     *
     * @return array<string, mixed>
     */
    public function toPublik(): array
    {
        return [
            'id' => 'titik-'.$this->id,
            'name' => $this->nama,
            'category' => $this->kategori,
            'categoryLabel' => KontenDesa::KATEGORI_TITIK_PETA[$this->kategori] ?? $this->kategori,
            'note' => $this->keterangan,
            'address' => $this->alamat,
            'hours' => $this->jam,
            'lat' => (float) $this->lintang,
            'lng' => (float) $this->bujur,
            'isSample' => $this->data_contoh,
        ];
    }
}
