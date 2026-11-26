# Deploy ke Vercel

Catatan: file deploy ini belum pernah diuji di Vercel. Kalau build gagal, baca log build dan perbaiki dari sana.

## 1. Database MySQL

Vercel tidak punya MySQL sendiri dan tidak menyimpan file. Pakai MySQL luar.

- TiDB Cloud Starter: gratis, kompatibel dengan MySQL (bukan MySQL asli), titik koneksi publik, wajib TLS, port 4000.
- Aiven MySQL gratis sudah ditutup untuk layanan baru sejak 6 November 2026. Paket Developer mulai 5 dolar per bulan.

Dari halaman Connect di penyedia database, catat host, port, nama database, pengguna, dan kata sandi.

## 2. Proyek di Vercel

1. Add New, Project, impor repositori GitHub.
2. Framework Preset: Other. Kosongkan Build Command dan Output Directory.
3. Environment Variables (isi sendiri, jangan dikirim lewat chat):

| Nama | Isi |
| --- | --- |
| APP_NAME | Marga Mulya |
| APP_KEY | hasil `php artisan key:generate --show` di laptop |
| APP_URL | alamat https proyek di Vercel |
| DB_HOST | host dari penyedia database |
| DB_PORT | 4000 untuk TiDB, 3306 untuk MySQL biasa |
| DB_DATABASE | nama database |
| DB_USERNAME | pengguna database |
| DB_PASSWORD | kata sandi database |

Variabel lain (APP_ENV, driver sesi, jalur cache sementara, sertifikat TLS) sudah ada di `vercel.json`.

## 3. Yang terjadi saat build

Skrip `vercel` di `composer.json` menjalankan migrasi, mengisi data awal (aman diulang), lalu membangun aset dengan `npm run build`.

## 4. Admin pertama

Belum ada cara membuat admin dari situs. Sementara, jalankan `php artisan admin:buat` di laptop dengan `DB_*` di `.env` menunjuk ke database produksi.
