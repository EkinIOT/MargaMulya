<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\LogAktivitas;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class RiwayatAktivitasController extends Controller
{
    /**
     * Riwayat aktivitas admin, terbaru di atas. Bisa disaring menurut jenis aksi dan admin.
     */
    public function index(Request $request): Response
    {
        $aksi = $request->string('aksi')->toString();
        $pengguna = $request->integer('pengguna');

        $baris = LogAktivitas::query()
            ->when(array_key_exists($aksi, LogAktivitas::AKSI), fn ($q) => $q->where('aksi', $aksi))
            ->when($pengguna > 0, fn ($q) => $q->where('user_id', $pengguna))
            ->orderByDesc('id')
            ->paginate(30)
            ->withQueryString()
            ->through(fn (LogAktivitas $log) => [
                'id' => $log->id,
                'waktu' => $log->created_at->settings(['locale' => 'id'])->translatedFormat('j M Y H:i'),
                'nama' => $log->nama,
                'aksi' => $log->aksi,
                'target' => $log->target,
                'keterangan' => $log->keterangan,
                'ip' => $log->ip,
            ]);

        return Inertia::render('admin/riwayat/index', [
            'baris' => $baris,
            'filter' => [
                'aksi' => array_key_exists($aksi, LogAktivitas::AKSI) ? $aksi : '',
                'pengguna' => $pengguna > 0 ? $pengguna : null,
            ],
            'daftarAksi' => LogAktivitas::AKSI,
            'daftarAdmin' => User::query()->where('is_admin', true)->orderBy('name')->get(['id', 'name']),
            'simpanHari' => LogAktivitas::SIMPAN_HARI,
        ]);
    }
}
