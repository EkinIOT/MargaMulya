# Deploy ke Vercel

Catatan: file deploy ini belum pernah diuji di Vercel. Kalau build gagal, baca log build dan perbaiki dari sana.

## 1. Database MySQL

Vercel tidak punya MySQL sendiri dan tidak menyimpan file. Pakai MySQL luar.

- TiDB Cloud Starter: gratis, kompatibel dengan MySQL (bukan MySQL asli), titik koneksi publik, wajib TLS, port 4000.
- Aiven MySQL gratis sudah ditutup untuk layanan baru sejak 6 November 2026. Paket Developer mulai 5 dolar per bulan.

Dari halaman Connect di penyedia database, catat host, port, nama database, pengguna, dan kata sandi.

## 2. Proyek di Vercel

1. Add New, Project, impor repositori GitHub.
2. Framework Preset: Other. Output Directory biarkan `public`. Build Command diisi seperti di bagian 3.
3. Environment Variables (isi sendiri, jangan dikirim lewat chat):

| Nama           | Isi                                               |
| -------------- | ------------------------------------------------- |
| APP_NAME       | Marga Mulya                                       |
| APP_KEY        | hasil `php artisan key:generate --show` di laptop |
| APP_URL        | alamat https proyek di Vercel                     |
| DB_HOST        | host dari penyedia database                       |
| DB_PORT        | 4000 untuk TiDB, 3306 untuk MySQL biasa           |
| DB_DATABASE    | nama database                                     |
| DB_USERNAME    | pengguna database                                 |
| DB_PASSWORD    | kata sandi database                               |
| ADMIN_NAMA     | nama admin pertama                                |
| ADMIN_EMAIL    | email admin pertama                               |
| ADMIN_PASSWORD | kata sandi admin pertama, minimal 12 karakter     |

Variabel lain (APP_ENV, driver sesi, jalur cache sementara, sertifikat TLS) sudah ada di `vercel.json`.

## 3. Yang terjadi saat build

Skrip `vercel` di `composer.json` menjalankan migrasi, mengisi data awal (aman diulang), dan membuat admin pertama.

Aset frontend **tidak** dibangun di Vercel, karena langkah build Node di Vercel tidak punya PHP sedangkan plugin Wayfinder butuh `php artisan`. Bangun di laptop dengan `npm run build`, lalu commit folder `public/build` (`git add -A`, commit, push). Di Vercel, Build and Output Settings: aktifkan override **Build Command** dan isi `echo "aset sudah dibangun di laptop"`. Setiap kali kode frontend berubah, jalankan `npm run build` lagi sebelum push.

## 4. Admin pertama

Saat build, `php artisan admin:dari-env` membuat admin dari `ADMIN_NAMA`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD`. Kalau akunnya sudah ada, hanya dipastikan menjadi admin. Kata sandi tidak diubah dari sini, jadi mengganti `ADMIN_PASSWORD` di Vercel tidak mengubah kata sandi akun yang sudah ada.

## Catatan cache

`vercel.json` memakai `CACHE_STORE=database`, jadi tabel `cache` harus ada di database (migrasi bawaan Laravel `create_cache_table`, ikut jalan lewat `php artisan migrate`). Peta di `/info-pesisir` dan data pesisir lain memakai cache ini; bila cache gagal, data tetap diambil langsung.

## Pendaftaran admin dengan kode undangan

Isi variabel `KODE_UNDANGAN_ADMIN` di Vercel (Settings, Environment Variables), lalu Redeploy.
Orang yang memegang kode itu bisa mendaftar sebagai admin di `/daftar-admin`.
Kosongkan atau hapus variabelnya untuk mematikan halaman itu. Ganti kodenya bila sudah bocor.
