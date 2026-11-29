<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string|null $osm_id
 * @property string $nama
 * @property string|null $keterangan
 * @property list<array{0: float, 1: float}> $poligon
 * @property string|null $ambang_msl_m
 * @property string|null $dasar_ambang
 * @property int $urutan
 * @property bool $diterbitkan
 * @property bool $data_contoh
 */
#[Fillable(['osm_id', 'nama', 'keterangan', 'poligon', 'ambang_msl_m', 'dasar_ambang', 'urutan', 'diterbitkan', 'data_contoh'])]
class ZonaRob extends Model
{
    protected $table = 'zona_rob';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'poligon' => 'array',
            'urutan' => 'integer',
            'diterbitkan' => 'boolean',
            'data_contoh' => 'boolean',
        ];
    }

    public function ambang(): ?float
    {
        return $this->ambang_msl_m === null ? null : (float) $this->ambang_msl_m;
    }

    /**
     * Geometri dan keterangan zona, tanpa status (status dihitung dari prakiraan).
     *
     * @return array<string, mixed>
     */
    public function toPublik(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->nama,
            'note' => $this->keterangan,
            'polygon' => array_map(fn (array $p) => [(float) $p[0], (float) $p[1]], $this->poligon),
            'threshold' => $this->ambang(),
            'basis' => $this->dasar_ambang,
            'isSample' => $this->data_contoh,
        ];
    }
}
