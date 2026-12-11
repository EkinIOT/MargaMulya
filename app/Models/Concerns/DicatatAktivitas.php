<?php

namespace App\Models\Concerns;

use App\Models\LogAktivitas;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Auth;

/**
 * Catat tambah, ubah, dan hapus ke riwayat aktivitas. Hanya bila ada admin yang sedang login,
 * jadi seeder, perintah konsol, dan pengajuan warga tidak masuk riwayat.
 * Model wajib punya metode labelLog(), misalnya "Berita: Judul".
 */
trait DicatatAktivitas
{
    public static function bootDicatatAktivitas(): void
    {
        static::created(fn (Model $model) => static::catatRiwayat('tambah', $model));

        static::updated(function (Model $model) {
            $kolom = array_values(array_diff(array_keys($model->getChanges()), ['updated_at']));

            if ($kolom !== []) {
                static::catatRiwayat('ubah', $model, 'Kolom: '.implode(', ', $kolom));
            }
        });

        static::deleted(fn (Model $model) => static::catatRiwayat('hapus', $model));
    }

    protected static function catatRiwayat(string $aksi, Model $model, ?string $keterangan = null): void
    {
        if (! Auth::check()) {
            return;
        }

        /** @var Model&self $model */
        LogAktivitas::catat($aksi, $model->labelLog(), $keterangan);
    }

    abstract public function labelLog(): string;
}
