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

Skrip `vercel` di `composer.json` menjalankan migrasi, mengisi data awal (aman diulang), lalu membangun aset dengan `npm run build`.

## 4. Admin pertama

Saat build, `php artisan admin:dari-env` membuat admin dari `ADMIN_NAMA`, `ADMIN_EMAIL`, dan `ADMIN_PASSWORD`. Kalau akunnya sudah ada, hanya dipastikan menjadi admin. Kata sandi tidak diubah dari sini, jadi mengganti `ADMIN_PASSWORD` di Vercel tidak mengubah kata sandi akun yang sudah ada.

## Catatan cache

`vercel.json` memakai `CACHE_STORE=database`, jadi tabel `cache` harus ada di database (migrasi bawaan Laravel `create_cache_table`, ikut jalan lewat `php artisan migrate`). Peta di `/info-pesisir` dan data pesisir lain memakai cache ini; bila cache gagal, data tetap diambil langsung.

## Peta wisata

`php artisan migrate` membuat tabel `titik_peta` (dan membuang tabel `zona_rob` lama). Isi titik lewat `/admin/titik-peta`, atau isi awal dari OpenStreetMap dengan `php artisan peta:impor-osm` (butuh internet), lalu salin `PESISIR_DESA_LAT` dan `PESISIR_DESA_LON` yang dicetaknya ke Environment Variables Vercel.

### Peta dasar Google Maps (opsional)

Peta wisata memakai Google Maps bila `VITE_GOOGLE_MAPS_KEY` terisi, dan OpenStreetMap bila kosong atau bila Google gagal dimuat (kunci ditolak, billing mati, jaringan). Cara membuat kunci: Google Cloud Console, aktifkan billing, aktifkan **Maps JavaScript API**, buat API key, lalu batasi ke HTTP referrers (`http://localhost:8000/*` dan domain Vercel) dan hanya ke Maps JavaScript API. Isi kunci di `.env` dan di Environment Variables Vercel, lalu bangun ulang frontend (`npm run build` atau deploy ulang), karena nilai `VITE_` ikut tertanam saat build.
