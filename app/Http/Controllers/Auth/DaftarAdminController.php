<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class DaftarAdminController extends Controller
{
    /**
     * Pendaftaran admin hanya terbuka bagi yang memegang kode undangan.
     * Bila KODE_UNDANGAN_ADMIN kosong, halaman ini tidak ada.
     */
    public function show(): Response
    {
        $this->pastikanAktif();

        return Inertia::render('auth/daftar-admin');
    }

    public function store(Request $request): RedirectResponse
    {
        $kode = $this->pastikanAktif();

        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'string', 'email', 'max:150', 'unique:users,email'],
            'password' => ['required', 'string', 'min:12', 'confirmed'],
            'kode' => ['required', 'string'],
        ], [
            'password.min' => 'Kata sandi minimal 12 karakter.',
            'password.confirmed' => 'Konfirmasi kata sandi tidak sama.',
            'email.unique' => 'Email ini sudah terdaftar.',
        ]);

        if (! hash_equals($kode, trim($data['kode']))) {
            throw ValidationException::withMessages(['kode' => 'Kode undangan salah.']);
        }

        $admin = new User([
            'name' => trim($data['name']),
            'email' => $data['email'],
            'password' => $data['password'],
        ]);
        $admin->forceFill(['is_admin' => true, 'email_verified_at' => now()])->save();

        Auth::login($admin);
        $request->session()->regenerate();

        return to_route('dashboard');
    }

    private function pastikanAktif(): string
    {
        $kode = trim((string) config('admin.kode_undangan'));

        abort_if($kode === '', 404);

        return $kode;
    }
}
