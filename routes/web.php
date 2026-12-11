<?php

use App\Http\Controllers\Admin\AgendaController;
use App\Http\Controllers\Admin\ApbdesController;
use App\Http\Controllers\Admin\AspirasiController as AdminAspirasiController;
use App\Http\Controllers\Admin\BeritaController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\DataDesaController;
use App\Http\Controllers\Admin\DestinasiWisataController;
use App\Http\Controllers\Admin\GaleriController as AdminGaleriController;
use App\Http\Controllers\Admin\KegiatanController;
use App\Http\Controllers\Admin\KelolaAdminController;
use App\Http\Controllers\Admin\RiwayatAktivitasController;
use App\Http\Controllers\Admin\KontakController;
use App\Http\Controllers\Admin\MediaController as AdminMediaController;
use App\Http\Controllers\Admin\PengumumanController;
use App\Http\Controllers\Admin\PesisirController as AdminPesisirController;
use App\Http\Controllers\Admin\ProdukUmkmController;
use App\Http\Controllers\Admin\ProfilController;
use App\Http\Controllers\Auth\DaftarAdminController;
use App\Http\Controllers\AspirasiController;
use App\Http\Controllers\Pesisir\PesisirController;
use App\Http\Controllers\Pesisir\TanyaLautController;
use App\Http\Controllers\Publik\BerandaController;
use App\Http\Controllers\Publik\GaleriController;
use App\Http\Controllers\Publik\InformasiDesaController;
use App\Http\Controllers\Publik\MediaController;
use App\Http\Controllers\Publik\PengajuanProdukController;
use App\Http\Controllers\Publik\ProfilDesaController;
use App\Http\Controllers\Publik\TransparansiController;
use App\Http\Controllers\Publik\UmkmController;
use App\Http\Controllers\Publik\WisataController;
use App\Http\Controllers\TanyaDesaController;
use Illuminate\Support\Facades\Route;

Route::get('/', BerandaController::class)->name('home');

// Halaman publik. Batas lomba: maksimal 10 halaman publik.
Route::get('profil-desa', ProfilDesaController::class)->name('desa.profil');
Route::get('informasi-desa', InformasiDesaController::class)->name('desa.informasi');
// Menu Potensi Desa: UMKM Desa dan Wisata Desa. Alamat lama /potensi dialihkan ke UMKM.
Route::get('umkm', UmkmController::class)->name('desa.umkm');
Route::get('wisata', WisataController::class)->name('desa.wisata');
Route::redirect('potensi', '/umkm', 301);
Route::post('umkm/ajukan', [PengajuanProdukController::class, 'store'])
    ->middleware('throttle:3,10')
    ->name('umkm.ajukan');
// Berita, pengumuman, dan agenda sekarang menjadi bagian Informasi Desa.
Route::redirect('kegiatan', '/informasi-desa', 301);
Route::get('transparansi', TransparansiController::class)->name('desa.transparansi');
// Foto unggahan admin (bukti dokumentasi kegiatan).
Route::get('media/{media}', [MediaController::class, 'show'])->name('media.show');
Route::get('galeri', GaleriController::class)->name('desa.galeri');
Route::inertia('info-pesisir', 'desa/info-pesisir')->name('desa.pesisir');
Route::redirect('peta-desa', '/wisata', 301);
Route::inertia('kontak', 'desa/kontak')->name('desa.kontak');
Route::post('kontak', [AspirasiController::class, 'store'])
    ->middleware('throttle:5,1')
    ->name('aspirasi.store');
Route::post('tanya-desa', TanyaDesaController::class)
    ->middleware('throttle:10,1')
    ->name('tanya-desa');

// Fitur pesisir (JSON): deteksi banjir rob dan penilaian layak melaut untuk nelayan.
Route::prefix('pesisir')->name('pesisir.')->middleware('throttle:30,1')->group(function () {
    Route::get('rob', [PesisirController::class, 'rob'])->name('rob');
    Route::get('peta', [PesisirController::class, 'peta'])->name('peta');
    Route::get('rob/prospek', [PesisirController::class, 'prospekRob'])->name('rob.prospek');
    Route::get('melaut', [PesisirController::class, 'melaut'])->name('melaut');
    Route::get('pilihan', [PesisirController::class, 'pilihan'])->name('pilihan');
});
Route::post('tanya-laut', TanyaLautController::class)
    ->middleware('throttle:10,1')
    ->name('tanya-laut');

// Pendaftaran admin dengan kode undangan. Mati bila KODE_UNDANGAN_ADMIN kosong.
Route::middleware('guest')->group(function () {
    Route::get('daftar-admin', [DaftarAdminController::class, 'show'])->name('daftar-admin');
    Route::post('daftar-admin', [DaftarAdminController::class, 'store'])->middleware('throttle:5,1')->name('daftar-admin.store');
});

// CMS desa. Hanya untuk akun admin (dibuat lewat `php artisan admin:buat`).
// Nama `dashboard` dipertahankan karena dipakai tata letak dan halaman pengaturan.
Route::middleware(['auth', 'verified', 'admin'])->group(function () {
    Route::get('admin', DashboardController::class)->name('dashboard');

    Route::prefix('admin')->name('admin.')->group(function () {
        Route::resource('pengumuman', PengumumanController::class)->except('show');
        Route::resource('berita', BeritaController::class)->except('show');
        Route::resource('agenda', AgendaController::class)->except('show');
        Route::resource('galeri', AdminGaleriController::class)->except('show');
        Route::resource('kegiatan', KegiatanController::class)->except('show');
        Route::resource('produk-umkm', ProdukUmkmController::class)->except('show');
        Route::resource('destinasi-wisata', DestinasiWisataController::class)->except('show');
        Route::resource('data-desa', DataDesaController::class)->except('show');
        Route::post('media', [AdminMediaController::class, 'store'])->middleware('throttle:60,1')->name('media.store');
        Route::get('profil', [ProfilController::class, 'edit'])->name('profil.edit');
        Route::put('profil', [ProfilController::class, 'update'])->name('profil.update');
        Route::get('apbdes', [ApbdesController::class, 'edit'])->name('apbdes.edit');
        Route::put('apbdes', [ApbdesController::class, 'update'])->name('apbdes.update');
        Route::get('kontak', [KontakController::class, 'edit'])->name('kontak.edit');
        Route::put('kontak', [KontakController::class, 'update'])->name('kontak.update');
        Route::get('aspirasi', [AdminAspirasiController::class, 'index'])->name('aspirasi.index');
        Route::patch('aspirasi/{aspirasi}', [AdminAspirasiController::class, 'update'])->name('aspirasi.update');
        Route::get('pesisir', [AdminPesisirController::class, 'show'])->name('pesisir.show');
        Route::put('pesisir', [AdminPesisirController::class, 'update'])->name('pesisir.update');
        Route::get('kelola-admin', [KelolaAdminController::class, 'index'])->name('kelola-admin.index');
        Route::patch('kelola-admin/{pengguna}', [KelolaAdminController::class, 'update'])->middleware('throttle:20,1')->name('kelola-admin.update');
        Route::get('riwayat', [RiwayatAktivitasController::class, 'index'])->name('riwayat.index');
        Route::post('pesisir/kalibrasi', [AdminPesisirController::class, 'kalibrasi'])->middleware('throttle:10,1')->name('pesisir.kalibrasi');
    });
});

require __DIR__.'/settings.php';
