<?php

use App\Http\Controllers\AspirasiController;
use App\Http\Controllers\TanyaDesaController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'home')->name('home');

// Halaman publik. Batas lomba: maksimal 10 halaman publik.
Route::inertia('profil-desa', 'desa/profil')->name('desa.profil');
Route::inertia('informasi-desa', 'desa/informasi')->name('desa.informasi');
Route::inertia('potensi', 'desa/potensi')->name('desa.potensi');
Route::inertia('jejak-hijau', 'desa/jejak-hijau')->name('desa.jejak');
// Berita, pengumuman, dan agenda sekarang menjadi bagian Informasi Desa.
Route::redirect('kegiatan', '/informasi-desa', 301);
Route::inertia('transparansi', 'desa/transparansi')->name('desa.transparansi');
Route::inertia('galeri', 'desa/galeri')->name('desa.galeri');
Route::inertia('kontak', 'desa/kontak')->name('desa.kontak');
Route::post('kontak', [AspirasiController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('aspirasi.store');
Route::post('tanya-desa', TanyaDesaController::class)
    ->middleware('throttle:10,1')
    ->name('tanya-desa');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

require __DIR__.'/settings.php';
