<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

/**
 * Pasangan kunci dan nilai untuk isi profil desa yang hanya satu per situs.
 *
 * @property string $kunci
 * @property mixed $nilai
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
class Pengaturan extends Model
{
    protected $table = 'pengaturan';

    protected $primaryKey = 'kunci';

    public $incrementing = false;

    protected $keyType = 'string';

    protected $fillable = ['kunci', 'nilai'];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return ['nilai' => 'array'];
    }

    public static function ambil(string $kunci, mixed $bawaan = null): mixed
    {
        $baris = static::query()->whereKey($kunci)->first();

        return $baris?->nilai ?? $bawaan;
    }

    public static function simpan(string $kunci, mixed $nilai): void
    {
        static::updateOrCreate(['kunci' => $kunci], ['nilai' => $nilai]);
    }
}
