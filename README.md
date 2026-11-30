# Marga Mulya

Website desa dan sistem manajemen konten (CMS) untuk Desa Marga Mulya, Kecamatan Mauk, Kabupaten Tangerang, Banten. Dibuat untuk IIT Challenge 2026, kategori EcoQuest AI Web Application.

Website: https://marga-mulya-rho.vercel.app

Warga dan pengunjung bisa membaca berita, pengumuman, dan agenda, melihat profil desa beserta grafik data, menelusuri katalog UMKM dan destinasi wisata, membuka galeri, melihat transparansi APBDes, membaca informasi pesisir (banjir rob dan layak melaut), serta mengirim aspirasi atau bertanya ke asisten "Tanya Desa". Perangkat desa mengelola semua isi lewat panel admin tanpa menulis kode.

## Teknologi

- Laravel 13, PHP 8.3 ke atas (Vercel memakai PHP 8.4)
- Inertia 3, React 19, TypeScript, Tailwind CSS v4
- Database MySQL (TiDB Cloud di produksi, SQLite untuk pengembangan lokal)
- Laravel Fortify untuk autentikasi, Recharts untuk grafik, motion dan lenis untuk animasi dan gulir halus
- Deploy di Vercel dengan `vercel-php`

## Menjalankan di komputer sendiri

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan db:seed --class=KontenDesaSeeder
php artisan db:seed --class=PengumumanSeeder
npm install
composer run dev        # atau: php artisan serve + npm run dev
```

Buka http://localhost:8000. Untuk membuat akun admin lokal:

```bash
php artisan admin:buat "Nama Admin" email@contoh.com
```

Perintah itu menanyakan kata sandi. Bisa juga dijalankan pada akun yang sudah ada untuk menjadikannya admin.

## Halaman publik

Ada 9 halaman publik (batas lomba 10). Semua memakai `PublicLayout` sebagai layout tetap (diatur di `resources/js/app.tsx`), jadi navbar tidak dimuat ulang saat berpindah halaman.

| URL               | Halaman                                                                 |
| ----------------- | ----------------------------------------------------------------------- |
| `/`               | Beranda                                                                 |
| `/profil-desa`    | Profil Desa                                                             |
| `/informasi-desa` | Informasi Desa: tab Berita, Pengumuman, Agenda, Data Desa (`?tab=`)     |
| `/umkm`           | Katalog UMKM, dengan formulir ajuan produk                              |
| `/wisata`         | Destinasi wisata                                                        |
| `/transparansi`   | Transparansi APBDes: anggaran, realisasi, dan foto bukti kegiatan       |
| `/galeri`         | Galeri foto                                                             |
| `/info-pesisir`   | Info Pesisir: banjir rob dan layak melaut                               |
| `/kontak`         | Kontak dan formulir aspirasi                                            |

Alamat lama `/potensi` dialihkan ke `/umkm`, `/kegiatan` ke `/informasi-desa`, dan `/peta-desa` ke `/wisata`.

Konten yang masih berupa contoh diberi label "Data Contoh". Kontak yang belum dikonfirmasi bernilai kosong, dan tombol WhatsApp UMKM tidak aktif sampai nomor asli diisi. Tombol "Aa" di kiri bawah mengaktifkan Mode Mudah Baca (huruf lebih besar dan kontras lebih tinggi).

## Panel admin (CMS)

Semua konten publik tersimpan di database dan diubah lewat `/admin`. Menu yang tersedia:

- Pengumuman, Berita, Agenda, Galeri, dan Kegiatan beserta foto bukti
- Produk UMKM, Destinasi Wisata, dan Data Desa (sumber grafik)
- Profil Desa, Kontak, dan APBDes (anggaran, realisasi, tanggal pembaruan)
- Aspirasi warga (dibaca dan ditandai statusnya)
- Pengaturan fitur pesisir

Halaman `/login` memakai email dan kata sandi.

### Mendaftarkan pengurus baru

Pengurus baru mendaftar sendiri lewat `/daftar-admin` dengan kode undangan. Kodenya diatur di variabel `KODE_UNDANGAN_ADMIN`. Jika variabel itu kosong, halamannya mengembalikan 404 dan pendaftaran mati. Rute ini dibatasi 5 percobaan per menit. Ganti kode undangan setelah dipakai atau jika sudah tersebar.

## Deploy ke Vercel

Setiap push ke `main` memicu deploy otomatis. Script `composer vercel` menjalankan migrasi, mengisi data awal, lalu membuat akun admin pertama dari variabel lingkungan lewat `php artisan admin:dari-env`.

Variabel lingkungan yang perlu diisi di Vercel:

| Variabel                                         | Keterangan                                                          |
| ------------------------------------------------ | ------------------------------------------------------------------- |
| `APP_KEY`                                        | Kunci aplikasi (`php artisan key:generate --show`)                  |
| `APP_URL`                                        | Alamat situs, misalnya `https://marga-mulya-rho.vercel.app`         |
| `APP_DEBUG`                                      | `false` di produksi                                                 |
| `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` | Koneksi MySQL / TiDB Cloud                         |
| `ADMIN_NAMA`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`    | Akun admin pertama, dibuat saat build                               |
| `KODE_UNDANGAN_ADMIN`                            | Kode untuk `/daftar-admin`                                          |
| `GEMINI_API_KEY`                                 | Opsional, untuk Tanya Desa                                          |

Catatan penting:

- Mengubah variabel lingkungan baru berlaku setelah Redeploy.
- `admin:dari-env` hanya membuat akun jika belum ada. Mengganti `ADMIN_PASSWORD` kemudian tidak mengubah kata sandi akun yang sudah ada.
- Hasil build React (`public/build`) di-commit ke repo. Setelah mengubah berkas di `resources/js` atau `resources/css`, jalankan `npm run build`, lalu commit folder `public/build` sebelum push.

## Tanya Desa (asisten)

Tombol "Tanya Desa" muncul di kanan bawah semua halaman publik. Pertanyaan dicocokkan dulu dengan isi situs (`resources/js/data/chat-knowledge.ts`), lalu dikirim ke `POST /tanya-desa` bersama konteks itu. Server memanggil Gemini dan memintanya menjawab hanya dari konteks tersebut.

```
GEMINI_API_KEY=isi-kunci-anda
GEMINI_MODEL=gemini-3.8-flash
```

Tanpa kunci, server membalas 503 dan widget memakai jawaban cadangan dari isi situs, jadi fitur tetap berjalan saat demo.

## Fitur pesisir: banjir rob dan layak melaut

Dua backend JSON untuk warga dan nelayan. Metode lengkap ada di `docs/PESISIR.md`, hasil validasi di `docs/VALIDASI_PESISIR.md`.

- `GET /pesisir/rob`: status rob (Aman, Waspada, Siaga, Awas, atau Tidak diketahui) untuk puncak pasang 7 hari ke depan, dari muka air model, wave setup, dan wind setup, dibanding ambang desa terkalibrasi atau pasang 92 hari terakhir, ambang dampak NOAA, peringatan BMKG, hujan, debit sungai, dan astronomi.
- `GET /pesisir/melaut`: layak melaut per jenis perahu dan daerah tangkap, dari 15 indikator (angin, hembusan, gelombang, kecuraman, laut silang, laut cepat memburuk, ensembel ECMWF, kesepakatan model, petir, hujan, jarak pandang, arus, muara, prakiraan BMKG, gempa dan tsunami).
- `POST /tanya-laut`: chatbot nelayan. Keputusan dibuat aturan pasti, Gemini (opsional) hanya merapikan bahasa.
- Admin: `GET/PUT /admin/pesisir`, `POST /admin/pesisir/kalibrasi`, dan `php artisan pesisir:kalibrasi-rob`.

Uji: `php artisan test --filter=Pesisir` dan `php tools/validasi_pesisir.php` (tanpa internet). Titik desa dan ambang rob masih perkiraan, ganti lewat variabel `PESISIR_*` di `.env.example` setelah survei.

## Struktur singkat

- `resources/js/pages/`: halaman publik, admin, dan autentikasi
- `resources/js/components/home/`: komponen Beranda dan ornamen latar
- `resources/js/layouts/public-layout.tsx`: navbar dan footer halaman publik
- `app/Http/Controllers/Publik`, `Admin`, `Pesisir`: pengendali per area
- `database/seeders/`: data contoh awal desa
- `public/images/beranda/`: foto WebP, kreditnya di `KREDIT.md`

## Kredit dan lisensi

Foto ilustrasi memakai lisensi CC BY atau CC BY-SA dari Wikimedia Commons, rinciannya di `public/images/beranda/KREDIT.md`. Proyek ini dibangun di atas Laravel React Starter Kit, berlisensi MIT.
