<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Satu batang pada grafik data desa.
 *
 * @property int $id
 * @property int $kelompok_id
 * @property string $label
 * @property string $nilai
 * @property int $urutan
 */
#[Fillable(['kelompok_id', 'label', 'nilai', 'urutan'])]
class DataBaris extends Model
{
    protected $table = 'data_baris';

    /**
     * @return BelongsTo<DataKelompok, $this>
     */
    public function kelompok(): BelongsTo
    {
        return $this->belongsTo(DataKelompok::class, 'kelompok_id');
    }

    /** Angka bulat bila tidak ada pecahan, supaya tampil "2230" dan bukan "2230.00". */
    public function angka(): int|float
    {
        $nilai = (float) $this->nilai;

        return floor($nilai) === $nilai ? (int) $nilai : $nilai;
    }
}
