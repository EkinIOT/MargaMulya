<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Throwable;

/**
 * Satu baris riwayat aktivitas admin. Tidak menyimpan kata sandi, isi foto, maupun isi artikel.
 *
 * @property int $id
 * @property int|null $user_id
 * @property string|null $nama
 * @property string $aksi
 * @property string|null $target
 * @property string|null $keterangan
 * @property string|null $ip
 * @property Carbon $created_at
 */
#[Fillable(['user_id', 'nama', 'aksi', 'target', 'keterangan', 'ip'])]
class LogAktivitas extends Model
{
    public const UPDATED_AT = null;

    protected $table = 'log_aktivitas';

    /** Jenis aksi beserta nama yang tampil di halaman Riwayat aktivitas. */
    public const AKSI = [
        'tambah' => 'Tambah',
        'ubah' => 'Ubah',
        'hapus' => 'Hapus',
        'login' => 'Login',
        'login_gagal' => 'Login gagal',
        'admin_aktif' => 'Admin diaktifkan',
        'admin_nonaktif' => 'Admin dinonaktifkan',
    ];

    /** Riwayat disimpan sekian hari, lalu dibersihkan. */
    public const SIMPAN_HARI = 90;

    /**
     * Catat satu aktivitas. Kegagalan mencatat tidak boleh menggagalkan permintaan admin.
     */
    public static function catat(string $aksi, ?string $target = null, ?string $keterangan = null, ?User $pengguna = null): void
    {
        try {
            $pengguna ??= Auth::user();

            static::create([
                'user_id' => $pengguna?->getKey(),
                'nama' => $pengguna ? mb_substr($pengguna->name, 0, 100) : null,
                'aksi' => $aksi,
                'target' => $target === null ? null : mb_substr($target, 0, 150),
                'keterangan' => $keterangan === null ? null : mb_substr($keterangan, 0, 255),
                'ip' => request()->ip(),
            ]);

            // Pembersihan sesekali, tanpa perlu penjadwal (Vercel tidak menjalankan cron Laravel).
            if (random_int(1, 50) === 1) {
                static::where('created_at', '<', now()->subDays(self::SIMPAN_HARI))->delete();
            }
        } catch (Throwable $e) {
            report($e);
        }
    }
}
