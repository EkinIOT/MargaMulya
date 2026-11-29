<?php

/*
 * Admin pertama untuk lingkungan tanpa terminal (Vercel). Diisi lewat variabel
 * lingkungan, lalu dibuat otomatis saat build oleh `php artisan admin:dari-env`.
 */
return [
    'nama' => env('ADMIN_NAMA', 'Admin Desa'),
    'email' => env('ADMIN_EMAIL'),
    'kata_sandi' => env('ADMIN_PASSWORD'),

    // Kode rahasia untuk halaman /daftar-admin. Kosong berarti halaman itu mati.
    'kode_undangan' => env('KODE_UNDANGAN_ADMIN'),
];
