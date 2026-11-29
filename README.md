# Marga Mulya

Platform Desa Marga Mulya (Kec. Mauk, Kab. Tangerang) untuk IIT Challenge 2026, dibangun di atas Laravel React Starter Kit (Laravel + Inertia + React + Tailwind).

## Menjalankan

```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
npm install
composer run dev        # atau: php artisan serve + npm run dev
```

Buka http://localhost:8000.

## Halaman publik (10 dari batas 10)

| URL               | Halaman                                                             | Berkas                        |
| ----------------- | ------------------------------------------------------------------- | ----------------------------- |
| `/`               | Beranda                                                             | `pages/home.tsx`              |
| `/profil-desa`    | Profil Desa                                                         | `pages/desa/profil.tsx`       |
| `/informasi-desa` | Informasi Desa: tab Berita, Pengumuman, Agenda, Data Desa (`?tab=`) | `pages/desa/informasi.tsx`    |
| `/umkm`           | UMKM Desa                                                           | `pages/desa/umkm.tsx`         |
| `/wisata`         | Wisata Desa                                                         | `pages/desa/wisata.tsx`       |
| `/transparansi`   | Transparansi APBDes (Data Contoh)                                   | `pages/desa/transparansi.tsx` |
| `/galeri`         | Galeri                                                              | `pages/desa/galeri.tsx`       |
| `/info-pesisir`   | Info Pesisir: rob dan layak melaut                                  | `pages/desa/info-pesisir.tsx` |
| `/peta-desa`      | Peta Desa: titik desa dan zona rawan rob                            | `pages/desa/peta-desa.tsx`    |
| `/kontak`         | Kontak dan formulir aspirasi                                        | `pages/desa/kontak.tsx`       |

Alamat lama `/potensi` dialihkan ke `/umkm`, dan `/kegiatan` ke `/informasi-desa` (redirect, bukan halaman).

Navbar dibuat ringkas dengan menu tarik-turun (Profil Desa, Informasi Desa, Potensi Desa).

Semua halaman memakai `PublicLayout` sebagai layout tetap (diatur di `resources/js/app.tsx`), jadi navbar tidak dimuat ulang saat berpindah halaman. Formulir aspirasi memakai `POST /kontak` dan menyimpan ke tabel `aspirasi` (jalankan `php artisan migrate`). Halaman admin untuk membaca aspirasi belum dibuat.

## Struktur Beranda

- `resources/js/data/homepage.ts`: seluruh konten Beranda (nanti diganti props dari CMS)
- `resources/js/components/home/`: komponen per section
- `resources/js/layouts/public-layout.tsx`: navbar + footer halaman publik
- `public/images/beranda/`: foto WebP, kreditnya di `KREDIT.md`

Data bertanda `isSample: true` tampil dengan label "Data Contoh". Kontak yang belum dikonfirmasi bernilai `null`, dan tombol WhatsApp UMKM tidak aktif sampai nomor asli diisi.

Library tambahan untuk tampilan publik: `motion` (animasi muncul, paralaks foto, titik bibit, garis progres gulir) dan `lenis` (gulir halus, otomatis mati bila pengunjung memilih gerakan dikurangi). Recharts untuk grafik data desa.

---

# Laravel + React Starter Kit

## Introduction

Our React starter kit provides a robust, modern starting point for building Laravel applications with a React frontend using [Inertia](https://inertiajs.com).

Inertia allows you to build modern, single-page React applications using classic server-side routing and controllers. This lets you enjoy the frontend power of React combined with the incredible backend productivity of Laravel and lightning-fast Vite compilation.

This React starter kit utilizes React 19, TypeScript, Tailwind, and the [shadcn/ui](https://ui.shadcn.com) and [radix-ui](https://www.radix-ui.com) component libraries.

## Official Documentation

Documentation for all Laravel starter kits can be found on the [Laravel website](https://laravel.com/docs/starter-kits).

## Contributing

Thank you for considering contributing to our starter kit! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

All contributions to the Starter Kits from now on should be made through [Maestro](https://github.com/laravel/maestro).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## License

The Laravel + React starter kit is open-sourced software licensed under the MIT license.

## Tanya Desa (asisten AI)

Tombol "Tanya Desa" muncul di kanan bawah semua halaman publik. Pertanyaan dicocokkan dulu dengan isi situs (`resources/js/data/chat-knowledge.ts`), lalu dikirim ke `POST /tanya-desa` bersama konteks itu. Server memanggil Gemini dan memintanya menjawab hanya dari konteks tersebut.

Isi di `.env`:

```
GEMINI_API_KEY=isi-kunci-anda
GEMINI_MODEL=gemini-3.8-flash
```

Tanpa kunci, server membalas 503 dan widget memakai jawaban cadangan dari isi situs, jadi fitur tetap berjalan saat demo.

## Fitur pesisir: banjir rob dan layak melaut (backend)

Dua backend JSON untuk warga dan nelayan, metode lengkap di `docs/PESISIR.md`, hasil validasi di `docs/VALIDASI_PESISIR.md`.

- `GET /pesisir/rob`: status rob (Aman, Waspada, Siaga, Awas, atau Tidak diketahui) untuk puncak pasang 7 hari ke depan,
  dari muka air model + wave setup + wind setup, dibanding ambang desa terkalibrasi atau pasang 92 hari terakhir,
  ambang dampak NOAA, peringatan BMKG, hujan, debit sungai, dan astronomi.
- `GET /pesisir/melaut`: layak melaut per jenis perahu dan daerah tangkap, dari 15 indikator (angin, hembusan, gelombang,
  kecuraman, laut silang, laut cepat memburuk, ensembel ECMWF, kesepakatan model, petir, hujan, jarak pandang, arus,
  muara, prakiraan BMKG, gempa/tsunami).
- `POST /tanya-laut`: chatbot nelayan. Keputusan dibuat aturan pasti; Gemini (opsional) hanya merapikan bahasa.
- Admin: `GET/PUT /admin/pesisir`, `POST /admin/pesisir/kalibrasi`, dan `php artisan pesisir:kalibrasi-rob`.

Uji: `php artisan test --filter=Pesisir` dan `php tools/validasi_pesisir.php` (tanpa internet).
