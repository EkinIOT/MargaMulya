<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\LogAktivitas;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class KelolaAdminController extends Controller
{
    /**
     * Daftar akun admin beserta status aktifnya.
     */
    public function index(Request $request): Response
    {
        $daftar = User::query()
            ->where('is_admin', true)
            ->orderByDesc('is_active')
            ->orderBy('name')
            ->get()
            ->map(fn (User $admin) => [
                'id' => $admin->id,
                'name' => $admin->name,
                'email' => $admin->email,
                'aktif' => $admin->is_active,
                'saya' => $admin->is($request->user()),
                'terakhir_login' => $admin->last_login_at?->settings(['locale' => 'id'])->translatedFormat('j M Y H:i'),
                'bergabung' => $admin->created_at?->settings(['locale' => 'id'])->translatedFormat('j F Y'),
            ])
            ->values();

        return Inertia::render('admin/kelola-admin/index', [
            'daftar' => $daftar,
        ]);
    }

    /**
     * Aktifkan atau nonaktifkan satu admin. Akun tidak dihapus, jadi bisa diaktifkan lagi.
     */
    public function update(Request $request, User $pengguna): RedirectResponse
    {
        abort_unless($pengguna->is_admin, 404);

        $data = $request->validate(['aktif' => ['required', 'boolean']]);
        $aktif = (bool) $data['aktif'];

        if (! $aktif) {
            if ($pengguna->is($request->user())) {
                return back()->withErrors(['aktif' => 'Anda tidak bisa menonaktifkan akun Anda sendiri.']);
            }

            $adminAktifLain = User::where('is_admin', true)
                ->where('is_active', true)
                ->whereKeyNot($pengguna->getKey())
                ->exists();

            if (! $adminAktifLain) {
                return back()->withErrors(['aktif' => 'Harus ada minimal satu admin aktif.']);
            }
        }

        $pengguna->forceFill(['is_active' => $aktif]);

        if (! $aktif) {
            // Putus sesi yang sedang berjalan dan "ingat saya" supaya akses berhenti saat itu juga.
            $pengguna->forceFill(['remember_token' => Str::random(60)]);

            if (config('session.driver') === 'database') {
                DB::table(config('session.table', 'sessions'))->where('user_id', $pengguna->getKey())->delete();
            }
        }

        $pengguna->save();

        LogAktivitas::catat($aktif ? 'admin_aktif' : 'admin_nonaktif', $pengguna->email);

        return back()->with('pesan', $aktif ? "{$pengguna->name} diaktifkan." : "{$pengguna->name} dinonaktifkan.");
    }
}
