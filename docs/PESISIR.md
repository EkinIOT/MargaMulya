# Fitur pesisir: deteksi banjir rob dan penilaian layak melaut

Dua backend untuk warga dan nelayan Desa Marga Mulya. Prinsipnya sama dengan SEMPAT dan PasporKebun:

- **Bukti dari banyak sumber, bukan satu angka.** Tidak ada satu indikator pun yang boleh menurunkan status.
- **Konservatif.** Bila model berbeda, yang dipakai yang paling buruk. Data yang gagal dibaca tidak pernah menghasilkan
  "Aman" atau "Layak".
- **Aturan pasti, bukan AI, untuk keputusan keselamatan.** AI (Gemini, opsional) hanya merapikan bahasa jawaban chatbot,
  dan jawabannya ditolak bila mengubah keputusan atau memuat angka yang tidak ada di data.
- **Setiap angka punya sumber**, dan yang belum terverifikasi ditulis terang-terangan (bagian 7).

Kode: `app/Services/Pesisir/` (logika murni, tanpa Laravel, kecuali `SumberData` dan `LayananPesisir`), pengaturan di
`config/pesisir.php`, validasi di `tools/validasi_pesisir.php` dan `docs/VALIDASI_PESISIR.md`.

## 1. Siapa yang sudah mengerjakan masalah serupa

| Pemain                                                  | Pendekatan                                                                                                                                                                                                                                                                                       | Yang kami ambil                                                                                                                                       |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| **BMKG** (Indonesia)                                    | Batas risiko pelayaran per jenis kapal: perahu nelayan angin > 15 knot dan gelombang > 1,25 m; tongkang 16 knot/1,5 m; feri 21 knot/2,5 m; kapal besar 27 knot/4 m. Peringatan dini banjir pesisir dari data _water level_ dan prediksi pasang surut, sering dipicu perigee + bulan baru/purnama | Batas BAHAYA melaut; peringatan rob resmi sebagai indikator (diisi admin); prakiraan wilayah Perairan Utara Tangerang (P.I.01) sebagai pendapat kedua |
| **INCOIS SVAS** (India)                                 | _Boat Safety Index_ dari tinggi gelombang, kecuraman, sebaran arah (laut silang), dan perkembangan cepat ombak angin; peringatan dibuat per lebar perahu (< 4, < 6, < 7 m), hingga 10 hari ke depan                                                                                              | Tiga kriteria yang sama: kecuraman, laut silang, laut cepat memburuk; batas per ukuran perahu                                                         |
| **NOAA NWS** (AS)                                       | _Small Craft Advisory_ untuk angin berkelanjutan 20-33 knot (ambang bawah berbeda per wilayah) dan/atau laut 4-10 kaki; "exercise caution" 15-20 knot                                                                                                                                            | Pembanding: batas BMKG untuk perahu nelayan (15 knot) lebih ketat daripada NOAA, cocok untuk perahu kecil kayu                                        |
| **Korea** (Jeong & Im, JMSE 2023)                       | Larangan berangkat kapal ikan kecil menurut panjang kapal: Hs = √(1 + 0,352·L) − 1. Pedoman ini akan mencegah 22 dari 25 kecelakaan terbalik di bawah Hs 3 m                                                                                                                                     | Batas WASPADA gelombang menurut panjang perahu                                                                                                        |
| **Department of Transport WA** (Australia)              | Tabel ukuran perahu vs gelombang (3 m: aman 0,5 m, waspada 1 m, jangan > 2 m); angin > 20 knot tidak aman; hembusan bisa 40% di atas angin rata-rata                                                                                                                                             | Pembanding ambang hembusan                                                                                                                            |
| **WMO HIGHWAY** (Danau Victoria)                        | Prakiraan khusus nelayan dua kali sehari, dirancang bersama nelayan, disebar lewat radio, bendera, dan WhatsApp; kematian akibat cuaca turun 30% (±300 jiwa/tahun)                                                                                                                               | Jawaban chatbot singkat dalam bahasa nelayan, dengan jam memburuk dan jam berangkat yang lebih tenang                                                 |
| **ECMWF ensemble**                                      | 51 skenario prakiraan; peluang, bukan satu angka                                                                                                                                                                                                                                                 | Peluang angin melewati batas BMKG (20% waspada, 50% bahaya)                                                                                           |
| **NOAA High Tide Flooding** (Sweet dkk. 2018)           | Ambang dampak nasional relatif terhadap MHHW: minor ~0,5 m, sedang ~0,8 m, besar ~1,2 m                                                                                                                                                                                                          | Cek besaran rob saat desa belum punya ambang terkalibrasi                                                                                             |
| **USGS / Stockdon dkk. 2006**                           | Muka air total = pasang surut + surge + wave setup + runup; rumus setup untuk pantai disipatif                                                                                                                                                                                                   | Wave setup pada muka air total rob                                                                                                                    |
| **Copernicus Marine (Météo-France SMOC/MFWAM), GloFAS** | Model global pasang surut + efek barometer (8 km), gelombang, debit sungai                                                                                                                                                                                                                       | Sumber data utama (lewat Open-Meteo, tanpa kunci API)                                                                                                 |
| **NOAA CO-OPS, UKHO, UTide**                            | Analisis harmonik kuadrat terkecil untuk ramalan pasang dan pemisahan pasang astronomis dari bagian non-pasang                                                                                                                                                                                   | Analisis harmonik 8 konstituen dari 92 hari model, P1 dan K2 diinferensi                                                                              |
| **NOAA P-Surge / P-ETSS**                               | Prakiraan muka air dijadikan peluang: galat dianggap normal (MAE = 0,8 σ), peluang = jumlah skenario di atas ambang                                                                                                                                                                              | Peluang puncak pasang melewati ambang desa, P98, dan ambang NOAA                                                                                      |
| **NOAA High Tide Flooding Outlook**                     | Prospek hari banjir pasang dari ramalan pasang + anomali muka laut                                                                                                                                                                                                                               | `GET /pesisir/rob/prospek`: 30 hari                                                                                                                   |
| **Google DeepMind WeatherNext 2**                       | Ensembel cuaca berbasis AI (64 anggota), tersedia lewat Open-Meteo                                                                                                                                                                                                                               | Satu dari tiga model ensembel angin                                                                                                                   |
| **NOAA GEFS**                                           | Ensembel global 31 anggota                                                                                                                                                                                                                                                                       | Model ensembel ketiga                                                                                                                                 |
| **MCA Inggris** (stabilitas kapal kecil)                | Monohull di bawah ±24 m bisa terbalik oleh ombak pecah yang lebih tinggi dari lebar kapal                                                                                                                                                                                                        | Jumlah ombak lebih tinggi dari lebar perahu (sebaran Rayleigh)                                                                                        |
| **IMO MSC.1/Circ.1228**                                 | Saran nakhoda di ombak dari belakang: kurangi kecepatan di bawah 1,8·√L knot agar tidak surf-riding/broaching                                                                                                                                                                                    | Saran kecepatan pulang dan indikator ombak dari belakang                                                                                              |
| **Open-Meteo Historical Forecast API**                  | Arsip prakiraan yang benar-benar tersedia saat itu                                                                                                                                                                                                                                               | Uji balik dengan kecelakaan nyata (`tools/uji_balik.php`)                                                                                             |

## 2. Banjir rob

### 2.1 Muka air total

```
TWL(t) = muka air model (pasang + efek barometer + anomali muka laut, Open-Meteo/SMOC)
       + koreksi tide gauge (opsional, meluruh e-folding 12 jam)
       + wave setup  (Stockdon 2006, pantai disipatif: 0,016·√(H0·L0))
       + wind setup  (τ·F / ρw·g·h, hanya komponen angin menuju darat, fetch 8 km agar tidak dihitung dua kali)
```

Puncak pasang dicari per jam untuk 7 hari ke depan (nilai tertinggi dalam jendela ±5 jam; pasang Teluk Jakarta campuran
condong tunggal, Formzahl 2,68, sehingga umumnya 1-2 puncak per hari).

### 2.2 Indikator

| Indikator                        | Pertanyaan                                                                                     | Bila menyala                                                                               | Batasan                                                                                                                        |
| -------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| 1. Ambang terkalibrasi desa      | Apakah air melewati muka air saat rob benar-benar masuk desa?                                  | ≥ ambang − 10 cm Waspada; ≥ ambang Siaga; ≥ ambang + 30 cm Awas; perkiraan tinggi genangan | Harus dikalibrasi dari kejadian nyata; digeser oleh penurunan tanah bila lajunya diisi                                         |
| 2. Persentil 92 hari             | Seberapa tinggi puncak ini dibanding 3 bulan terakhir pada model yang sama?                    | ≥ P85 Waspada; ≥ P98 Siaga                                                                 | Relatif, bukan genangan. Karena model dibandingkan dengan dirinya sendiri, bias model di pesisir saling menghapus              |
| 3. Ambang dampak NOAA            | Apakah muka air total di atas pasang tinggi rata-rata (MHHW) + 0,5 m / + 0,8 m?                | Minor: minimal Siaga; sedang: Awas                                                         | Diturunkan dari pantai AS; pantai yang turun cepat bisa tergenang di bawah ambang ini; MHHW dari 92 hari, bukan epoch 19 tahun |
| 4. Peringatan dini BMKG          | Apakah BMKG menerbitkan peringatan banjir pesisir Pesisir Utara Tangerang?                     | Aman → Waspada; selain itu naik satu tingkat                                               | Belum ada API resmi; admin mengisinya dari Info BMKG / BBMKG Wilayah II                                                        |
| 5. Hujan saat pasang             | Apakah hujan ≥ 20 mm dalam 6 jam sebelum s.d. 3 jam sesudah puncak?                            | Naik satu tingkat (air dari darat tertahan)                                                | Hujan model di titik desa                                                                                                      |
| 6. Hujan lebat harian            | ≥ 50 mm/hari (kategori lebat BMKG) dan pasang di atas median?                                  | Aman → Waspada                                                                             |                                                                                                                                |
| 7. Debit sungai (GloFAS)         | Debit ≥ 2× median 92 hari?                                                                     | Naik satu tingkat                                                                          | Resolusi 5 km; sungai kecil (Cimauk/Cidurian) bisa tidak terpilih tepat                                                        |
| 8. Astronomi                     | Perigee, bulan baru/purnama, deklinasi Bulan (pasang tropik), deklinasi Matahari (titik balik) | Menambah keyakinan; satu-satunya perkiraan bila data model tidak terbaca                   | Untuk pasang tipe harian, deklinasi lebih berpengaruh daripada fase                                                            |
| 9. Tide gauge IOC (opsional)     | Apakah air teramati sekarang lebih tinggi daripada model?                                      | Menambah selisihnya ke prakiraan, meluruh 12 jam                                           | Perlu kode stasiun; beda datum dihapus dengan rata-rata 72 jam                                                                 |
| 10. Harmonik (pasang astronomis) | Berapa bagian puncak yang berasal dari pasang astronomis, berapa dari angin/tekanan/anomali?   | Bagian non-pasang ≥ 15 cm dicatat sebagai alasan                                           | 92 hari tidak cukup memisahkan K1-P1 dan S2-K2 (butuh ±183 hari): keduanya diinferensi dengan rasio setimbang                  |
| 11. Peluang melewati ambang      | Seberapa yakin air melewati ambang desa?                                                       | ≥ 20% menaikkan Aman ke Waspada                                                            | σ bawaan 0,15 m adalah asumsi; diukur dari tide gauge bila ada                                                                 |

Hujan dan debit sungai bersama-sama hanya menaikkan **satu** tingkat. Tanpa ambang apa pun, status "Aman" diganti
"Tidak diketahui".

### 2.3 Mode dan keyakinan

| Mode                 | Kapan                                      | Keyakinan                                                         |
| -------------------- | ------------------------------------------ | ----------------------------------------------------------------- |
| `terkalibrasi`       | Ambang desa sudah diisi                    | tinggi bila astronomi atau BMKG ikut mendukung, selain itu sedang |
| `statistik`          | Belum dikalibrasi, riwayat model ≥ 30 hari | sedang                                                            |
| `model_tanpa_ambang` | Riwayat model < 30 hari                    | rendah, "Aman" tidak mungkin                                      |
| `astronomis`         | Data muka air tidak terbaca                | rendah, status "Tidak diketahui"                                  |

### 2.4 Kalibrasi dari kejadian rob nyata

Model global ±8 km tidak tahu tinggi tanggul dan tanah desa. Ambang paling tepat didapat dari kejadian nyata:

```bash
# Waktu laporan (WIB) = tinggi genangan di titik terendah (meter), dalam 92 hari terakhir
php artisan pesisir:kalibrasi-rob "2026-11-20 07:00=0.20" "2026-11-21 08:00=0.15" --simpan
```

Untuk tiap kejadian dicari muka air total model tertinggi ±3 jam dari laporan, lalu ambang = muka air − tinggi genangan.
Yang dipakai adalah median semua kejadian (tahan terhadap satu laporan keliru). Admin juga bisa memakai
`POST /admin/pesisir/kalibrasi`.

## 3. Layak melaut

### 3.1 Cara menilai

Setiap jam dari berangkat sampai pulang dinilai, lalu dipakai jam **terburuk**. Satu indikator BAHAYA = **TIDAK LAYAK**,
satu WASPADA = **HATI-HATI**, selain itu **LAYAK**. Data gelombang atau cuaca tidak terbaca, atau lebih dari 25% jam di luar
jangkauan prakiraan, membuat hasil paling baik HATI-HATI.

### 3.2 Indikator

| Indikator                                          | Waspada                                                                                                        | Bahaya                                                   | Sumber batas                                         |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------- |
| Kecepatan angin                                    | ≥ 11 knot (Beaufort 4)                                                                                         | > 15 knot (perahu < 10 GT), > 16 knot (10-30 GT)         | BMKG; WMO Beaufort                                   |
| Hembusan                                           | ≥ 17 knot (Beaufort 5)                                                                                         | ≥ 22 knot (Beaufort 6, awal _Small Craft Advisory_ NOAA) | WMO; NOAA                                            |
| Tinggi gelombang signifikan                        | > min(Jeong & Im menurut panjang, 80% batas BMKG); perahu 8 m: 0,95 m                                          | > 1,25 m (perahu nelayan), > 1,5 m (10-30 GT)            | BMKG; Jeong & Im 2023                                |
| Gelombang tertinggi                                | info: ±1,86 × Hs (sebaran Rayleigh, ±1000 gelombang)                                                           |                                                          |                                                      |
| Kecuraman Hs/L (L dari dispersi di kedalaman zona) | ≥ 0,04 dan Hs cukup besar                                                                                      |                                                          | JCOMM/MaxWave, INCOIS SVAS                           |
| Laut silang                                        | ombak angin dan alun ≥ 0,3 m, beda arah ≥ 60°                                                                  |                                                          | INCOIS SVAS (crossing sea)                           |
| Laut cepat memburuk                                | ombak angin naik ≥ 0,3 m dan ≥ 50% dalam 6 jam                                                                 |                                                          | INCOIS SVAS (rapid development); ambang pilihan kami |
| Peluang ensembel multi-model                       | rata-rata peluang tiga model (ECMWF 51, WeatherNext 2 64, GEFS 31) angin > batas atau hembusan ≥ 22 knot ≥ 20% | ≥ 50%                                                    | Ambang bertingkat seperti Whisp; bobot model sama    |
| Ombak setinggi lebar perahu                        | diperkirakan ≥ 1 ombak lebih tinggi dari lebar perahu saat laut curam/berbuih                                  |                                                          | MCA; sebaran Rayleigh                                |
| Ombak dari belakang saat pulang                    | ombak ≥ batas waspada dari sektor buritan (α ≥ 135°) dan kecepatan jelajah > 1,8·√L/cos(180°−α)                | (saran kecepatan selalu diberikan sebagai info)          | IMO MSC.1/Circ.1228                                  |
| Kesepakatan model gelombang                        | beda ≥ 0,5 m atau hanya sebagian model melewati batas                                                          | (keputusan memakai yang tertinggi)                       | Seperti aturan dua peta hutan PasporKebun            |
| Badai petir                                        | CAPE ≥ 1500 J/kg + hujan                                                                                       | kode cuaca WMO 95/96/99                                  |                                                      |
| Hujan                                              | ≥ 10 mm/jam                                                                                                    |                                                          |                                                      |
| Jarak pandang                                      | < 1 km                                                                                                         | < 200 m                                                  |                                                      |
| Arus                                               | ≥ 2 knot, atau ≥ 1 knot melawan angin ≥ 11 knot                                                                |                                                          |                                                      |
| Air di muara                                       | muka air saat berangkat/pulang di bawah batas (bila diisi)                                                     |                                                          | Diisi admin                                          |
| Prakiraan BMKG P.I.01                              | gelombang/angin di atas batas waspada, atau ada teks peringatan                                                | di atas batas BMKG                                       | BMKG                                                 |
| Gempa BMKG                                         | info gempa ≤ 300 km                                                                                            | gempa berpotensi tsunami ≤ 600 km, ≤ 3 jam               | Seperti SEMPAT                                       |
| Cahaya                                             | info: berangkat/pulang saat gelap                                                                              |                                                          |                                                      |

### 3.3 Saran waktu

- **Kondisi memburuk mulai jam X**: jam pertama berstatus bahaya setelah berangkat.
- **Waktu berangkat yang lebih tenang**: jam berangkat terdekat dalam 48 jam yang seluruh jendelanya tanpa waspada maupun
  bahaya; bila tidak ada, jam tanpa bahaya. Tidak ditampilkan bila data tidak lengkap.

### 3.4 Chatbot "Tanya Laut"

1. `PemahamPesan` membaca waktu ("besok subuh", "jam 3 sore", "lusa"), lama ("8 jam", "pulang jam 12", "seharian"),
   perahu ("3 GT", "kapal 7 gt", "panjang 9 meter"), daerah ("Pulau Laki", "Lancang", "dekat pantai") dan topik
   (angin, ombak, petir, arus, pasang, rob, gempa). Aturan pasti, bukan AI.
2. Penilaian di atas dijalankan. Yang tidak disebut diisi asumsi yang ditulis di jawaban.
3. Jawaban templat disusun (selalu tersedia, juga saat demo tanpa kunci AI).
4. Bila `GEMINI_API_KEY` diisi, Gemini merapikan bahasa dari FAKTA. Jawabannya **ditolak** bila tidak memuat label
   keputusan yang sama, memuat "tidak layak" untuk keputusan layak, atau memuat angka yang tidak ada di fakta.

## 4. API

| Metode dan alamat                                                                                 | Isi                                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /pesisir/rob`                                                                                | Status rob, puncak pasang 7 hari (komponen, persentil, alasan), ambang, deret per jam, tindakan, sumber                                                                                    |
| `GET /pesisir/zona-rob`                                                                           | Status tiap zona rawan rob (aman, hati-hati, bahaya, belum dinilai) pada tiap puncak pasang 7 hari; memakai hitungan dan cache yang sama dengan `/pesisir/rob`                             |
| `GET /pesisir/rob/prospek`                                                                        | Prospek pasang tinggi 30 hari (harmonik + anomali muka laut), untuk perencanaan                                                                                                            |
| `GET /pesisir/melaut?berangkat=2026-11-30T04:00&durasi=8&perahu=perahu&panjang=8&zona=pulau_laki` | Keputusan, indikator terburuk + jamnya, profil per jam, saran waktu                                                                                                                        |
| `GET /pesisir/peta?perahu=perahu&panjang=8&durasi=8`                                              | Peta prakiraan: tiap daerah tangkap x 8 langkah waktu (Sekarang, +1, +2, +3, +6, +12, +24, +48 jam), dinilai dengan algoritma yang sama seperti `melaut`; satu panggilan untuk semua titik |
| `GET /pesisir/pilihan`                                                                            | Daftar daerah tangkap dan jenis perahu untuk formulir                                                                                                                                      |
| `POST /tanya-laut` `{"pesan": "...", "konteks": {"perahu": "perahu", "zona": "pulau_laki"}}`      | `jawaban`, `mode` (templat/ai), `dipahami`, `asumsi`, `keputusan`, hasil lengkap `melaut`                                                                                                  |
| `GET` / `PUT /admin/pesisir` (admin)                                                              | `ambang_msl_m`, `ambang_tanggal`, `batas_surut_muara_m`, `peringatan_bmkg: {mulai, selesai, catatan}`                                                                                      |
| `POST /admin/pesisir/kalibrasi` (admin)                                                           | `{"kejadian": [{"waktu": "2026-11-20 07:00", "genangan_m": 0.2}], "simpan": true}`                                                                                                         |

Semua sumber luar diambil paralel (`Http::pool`), batas waktu 8 detik per sumber, dan disimpan di cache 15 menit
(BMKG maritim 60 menit, debit sungai 6 jam, gempa 2 menit). Di Vercel `CACHE_STORE=database` (tabel `cache` harus sudah dimigrasi), jadi cache bertahan antar permintaan. Bila cache
gagal dibaca atau ditulis, data tetap diambil langsung dan tidak dianggap sumber gagal. Peta memakai satu
permintaan `/pesisir/peta` per profil perahu; menggeser waktu atau mengganti lapisan tidak memanggil server lagi.

## 4a. Zona rawan rob di Peta Desa

Halaman `/peta-desa` menampilkan titik (UMKM, fasilitas umum, ATM, tambatan, titik evakuasi, wisata) dan zona rawan rob dalam satu peta.

**Data.** Tabel `titik_peta` dan `zona_rob`, diisi lewat `/admin/titik-peta` dan `/admin/zona-rob`. Titik wisata diambil dari Destinasi wisata (jangan diisi dua kali). UMKM diisi sebagai titik kategori UMKM karena produk UMKM tidak punya koordinat.

**Aturan status zona** (`PenilaiZonaRob`), untuk tiap puncak pasang dengan muka air total TWL (meter, datum MSL model Open-Meteo):

| Kondisi                                                                             | Status                                      |
| ----------------------------------------------------------------------------------- | ------------------------------------------- |
| Zona tanpa ambang genangan                                                          | Belum dinilai (abu-abu, tidak pernah hijau) |
| TWL >= ambang zona                                                                  | Bahaya                                      |
| TWL >= ambang - `pita_waspada_m`, atau peluang melewati ambang >= `peluang_waspada` | Hati-hati                                   |
| Selain itu                                                                          | Aman                                        |
| Status Aman, tetapi status desa pada puncak itu bukan Aman                          | dinaikkan jadi Hati-hati                    |

Peluang dihitung dari ketidakpastian `ketidakpastian_sigma_m` (sama dengan penilaian desa). Bila data laut tidak terbaca (mode astronomis atau tanpa puncak), semua zona Belum dinilai dan peta menampilkannya abu-abu dengan keterangan bahwa abu-abu tidak berarti aman.

**Ambang tiap zona harus dari data lapangan.** Model elevasi yang tersedia gratis (DEMNAS ~8 m, Copernicus 30 m) punya galat tegak yang lebih besar dari tinggi rob, jadi status Aman dari elevasi saja tidak aman dipakai. Cara mengisi:

1. Catat kejadian genangan nyata di zona itu: waktu dan tinggi genangan di titik terendah.
2. Di form zona, bagian "Hitung ambang dari kejadian rob", masukkan kejadian (maksimal 92 hari ke belakang, sesuai data muka air yang tersedia). Alat ini memakai kalibrasi yang sama dengan `POST /admin/pesisir/kalibrasi` dan mengambil median (TWL - genangan).
3. Pakai angka yang disarankan, lalu isi "Dasar angka ambang" (kejadian apa, kapan, siapa pencatatnya). Kolom ini wajib bila ambang diisi.

**Isi awal dari OpenStreetMap.** `php artisan peta:impor-osm` mencari Desa Marga Mulya di OpenStreetMap (batas desa bila ada, kalau tidak titik nama tempat dengan radius 1,5 km), lalu:

- mengambil titik ATM, bank, sekolah, tempat ibadah, klinik, apotek, pasar, toko, SPBU, dermaga, dan titik kumpul sebagai titik peta (bukan Data Contoh, keterangan menyebut sumber OSM);
- mengambil area permukiman (`landuse=residential`) yang paling dekat garis pantai sebagai zona rob. Bentuk zona asli dari OSM, tetapi ambangnya **angka contoh** (0,25 m untuk zona terdekat pantai, naik 0,15 m per zona), jadi zona ditandai Data Contoh sampai diisi dari kejadian nyata;
- mencetak `PESISIR_DESA_LAT` dan `PESISIR_DESA_LON` untuk `.env`.

Pilihan: `--coba` (lihat hasil tanpa menyimpan), `--hapus-contoh-lama` (hapus data contoh lama yang bukan dari OSM), `--radius=1500`, `--maks-zona=6`. Perintah bisa dijalankan ulang: data dicocokkan lewat `osm_id`, dan ambang zona yang sudah diisi data lapangan tidak ditimpa. Data Google Maps tidak dipakai karena ketentuan Google melarang menyalinnya ke basis data lain; OSM berlisensi ODbL dan atribusinya tampil di peta.

## 5. Sumber data

| Sumber               | Alamat                                                                                                                                 | Dipakai untuk                                                                                                                          |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Open-Meteo Marine    | `marine-api.open-meteo.com/v1/marine`                                                                                                  | muka air (`sea_level_height_msl`, sudah termasuk efek barometer), gelombang, alun, arus; pembanding `models=ecmwf_wam,ncep_gfswave016` |
| Open-Meteo Forecast  | `api.open-meteo.com/v1/forecast`                                                                                                       | angin, hembusan, hujan, kode cuaca, jarak pandang, CAPE, siang/malam                                                                   |
| Open-Meteo Ensemble  | `ensemble-api.open-meteo.com/v1/ensemble`, `models=ecmwf_ifs025`, `google_weathernext2_ensemble`, `gfs025` (satu permintaan per model) | 146 skenario angin dan hembusan                                                                                                        |
| Open-Meteo Flood     | `flood-api.open-meteo.com/v1/flood`                                                                                                    | debit sungai GloFAS v4                                                                                                                 |
| BMKG Gempa           | `data.bmkg.go.id/DataMKG/TEWS/autogempa.json`                                                                                          | gempa dan potensi tsunami                                                                                                              |
| BMKG Maritim         | `peta-maritim.bmkg.go.id/public_api/perairan/...`                                                                                      | prakiraan Perairan Utara Tangerang (P.I.01)                                                                                            |
| IOC SLSMF (opsional) | `ioc-sealevelmonitoring.org/service.php?query=data`                                                                                    | tide gauge real-time                                                                                                                   |

Atribusi wajib di tampilan: "Sumber: BMKG" dan "Data cuaca: Open-Meteo (CC BY 4.0)". Open-Meteo gratis untuk penggunaan
nonkomersial; penggunaan komersial butuh kunci API.

## 6. Pengaturan penting (`config/pesisir.php` dan `.env`)

| Variabel                               | Isi                                                                     |
| -------------------------------------- | ----------------------------------------------------------------------- |
| `PESISIR_DESA_LAT`, `PESISIR_DESA_LON` | Titik desa (sekarang PERKIRAAN, ganti dengan titik kantor desa)         |
| `PESISIR_ROB_LAUT_LAT/LON`             | Titik laut ±5 km lepas pantai untuk muka air                            |
| `PESISIR_ROB_AMBANG_M`                 | Ambang rob terkalibrasi (lebih baik lewat perintah kalibrasi)           |
| `PESISIR_ROB_SUBSIDENS`                | Laju penurunan tanah cm/tahun (bawaan 0; Kosambi tercatat 8,6 cm/tahun) |
| `PESISIR_IOC_STASIUN`                  | Kode stasiun tide gauge IOC terdekat                                    |
| `PESISIR_BATAS_SURUT_MUARA_M`          | Muka air minimum agar perahu bisa keluar-masuk muara                    |
| `PESISIR_URL_BMKG_MARITIM`             | Alamat JSON prakiraan maritim BMKG (kosongkan untuk mematikan)          |

## 7. Catatan jujur

- **Peta prakiraan** hanya menilai titik sampel daerah tangkap terdaftar. Area berwarna adalah perkiraan batas tampilan (`radius_km` di `config/pesisir.php`, dipotong garis tengah antar-titik), bukan batas resmi dan bukan jaminan aman; di luar area laut tidak dinilai. Lapisan pasang surut tidak ditampilkan karena datanya satu titik muka laut, bukan data spasial. Lapisan gelombang, angin, arah angin, hujan, dan suhu udara (`temperature_2m`, skala warna hanya tampilan) memakai nilai dari model di titik yang sama.
- **Belum diuji dengan internet sungguhan.** Server pengembangan tidak bisa menjangkau Open-Meteo dan BMKG, jadi logika
  diuji dengan data sintetis berbentuk sama (`tools/validasi_pesisir.php`) dan HTTP palsu (`tests/Feature/PesisirTest.php`,
  lulus di GitHub Actions). Uji balik dengan kejadian nyata (`tools/uji_balik.php`) harus dijalankan di laptop yang
  terhubung internet.
- **Belum terverifikasi:** alamat JSON BMKG maritim untuk P.I.01 (pola alamatnya diambil dari contoh wilayah lain) dan
  nama kolomnya; nama model `ecmwf_ifs025` dan `gfs025` di Ensemble API (`google_weathernext2_ensemble` tercantum di dokumentasi Open-Meteo)
  dan penamaan kolom anggota `wind_speed_10m_memberNN`;
  kolom berakhiran `_ecmwf_wam` / `_ncep_gfswave016` saat beberapa model diminta. Bila salah satu berbeda, sumber itu
  tercatat "tidak terbaca" dan penilaian tetap berjalan dengan sumber lain.
- **Koordinat desa, titik laut, dan daerah tangkap (kecuali Pulau Pari) masih perkiraan**, begitu pula lebar dan
  kecepatan jelajah tiap jenis perahu (dipakai untuk indikator lebar perahu dan IMO).
- **Ambang statistik rob bukan tinggi genangan.** Tanpa kalibrasi, sistem hanya bisa mengatakan "pasang ini termasuk
  tertinggi 3 bulan", bukan "air masuk 20 cm". Kalibrasi dari 3-5 kejadian rob nyata sangat dianjurkan.
- Batas "Waspada" untuk laut cepat memburuk, peluang ensembel, dan beda antarmodel adalah pilihan kami yang terdokumentasi;
  INCOIS tidak memublikasikan ambang BSI-nya secara terbuka.
- Model cuaca tidak menangkap badai lokal yang tumbuh dalam hitungan menit. Keputusan akhir tetap pada nakhoda, dan situs
  ini tidak menggantikan peringatan resmi BMKG, BPBD, maupun syahbandar.

## 8. Uji balik dengan kejadian nyata

`php tools/uji_balik.php --tulis` (butuh internet, tanpa basis data) menghasilkan `docs/UJI_BALIK_PESISIR.md`:

1. Tiga kecelakaan karena gelombang (KM Putri Lancar Samudera di Laut Jawa perairan Indramayu, 15 Des 2025; kapal Pendi
   Jaya di Teluk Penyu Cilacap, 27 Jul 2026; kapal nelayan di perairan Pulau Tinjil, 20 Jul 2023) dinilai dengan prakiraan
   yang tersedia saat itu (Open-Meteo Historical Forecast API). Harapan: HATI-HATI atau TIDAK LAYAK.
2. Empat periode peringatan rob BMKG untuk Pesisir Utara Tangerang (23-24 Des 2025, 1-6 Jan 2026, 18-22 Jan 2026,
   24 Mar 2026) dinilai dengan mode statistik seolah sore sebelumnya. Harapan: minimal Waspada.

Jumlah kejadian kecil, jadi ini uji kewajaran. Ensembel, BMKG maritim, dan gempa tidak ikut karena tidak ada arsipnya.

## Sumber

- BMKG, batas risiko per jenis kapal: https://jatim.antaranews.com/berita/1095415/bmkg-imbau-nelayan-waspada-gelombang-tinggi-hingga-4-meter , https://www.detik.com/sumbagsel/berita/d-8179092/bmkg-minta-nelayan-waspadai-angin-kencang-di-perairan-lampung
- BMKG, prakiraan Perairan Utara Tangerang (P.I.01): https://www.bmkg.go.id/cuaca/maritim/P.I.01
- BMKG, peringatan rob Super New Moon 14 Juli 2026: https://www.nu.or.id/nasional/bmkg-peringatkan-ancaman-banjir-rob-di-sejumlah-wilayah-pesisir-puncak-pasang-laut-diprediksi-14-juli-2026-F2ErW
- BMKG, rob Pesisir Utara Tangerang (contoh 18-22 Jan 2026): https://bbmkg2.bmkg.go.id/wp-content/uploads/2026/01/Press-Release-17-22-Januari-2026.pdf
- Kategori hujan harian BMKG: https://www.medcom.id/nasional/peristiwa/3NOGy5zN-bmkg-hujan-ekstrem-landa-jakarta
- INCOIS SVAS: https://incois.gov.in/site/services/SVA_overview.jsp ; Aditya dkk. 2020, J. Operational Oceanography, https://www.tandfonline.com/doi/full/10.1080/1755876X.2020.1846267
- NOAA Small Craft Advisory: https://marinenavigation.noaa.gov/weather-warnings.html , https://www.weather.gov/marine/cwd
- Jeong & Im 2023, departure restriction Korean small fishing vessels: https://www.mdpi.com/2077-1312/11/7/1302
- Department of Transport WA, Weather or not: https://transport.wa.gov.au/marine/recreational-boating/weather
- WMO HIGHWAY: https://wmo.int/node/13801
- Sweet dkk. 2018, NOAA Tech. Rep. NOS CO-OPS 086 (ambang high tide flooding): https://repository.library.noaa.gov/view/noaa/17403
- Stockdon dkk. 2006, setup, swash, runup: https://pubs.usgs.gov/publication/70030520
- Karakteristik pasang surut Teluk Jakarta (Formzahl): https://core.ac.uk/download/487568375.pdf
- Penurunan tanah Kabupaten Tangerang (Kosambi -8,6 cm/tahun): https://doaj.org/article/6419ff7a11fd43798d263d058185b143
- Armada dan daerah tangkap Kab. Tangerang: https://mongabay.co.id/2024/09/21/laut-tercemar-nelayan-tangerang-sulit-mendapatkan-rajungan/
- Open-Meteo Marine (sea level termasuk efek barometer, ketelitian pesisir terbatas): https://open-meteo.com/en/docs/marine-weather-api
- Open-Meteo Ensemble: https://open-meteo.com/en/docs/ensemble-api ; Flood (GloFAS): https://open-meteo.com/en/docs/flood-api
- IOC Sea Level Station Monitoring Facility API: http://www.ioc-sealevelmonitoring.org/service.php?query=help
- Jean Meeus, Astronomical Algorithms (2nd ed., 1998), bab 25 dan 47.
- SEMPAT (pembacaan BMKG autogempa): https://github.com/imon064/SEMPAT-hackathon
- Analisis harmonik (UTide, Codiga 2011): https://www.po.gso.uri.edu/codiga/utide/2011Codiga-UTide-Report.pdf ; panjang data dan konstituen (IAPSO, EGU 2024): https://presentations.copernicus.org/EGU24/EGU24-7830_presentation.pdf
- NOAA P-Surge (galat normal, MAE = 0,8 σ): https://www.nrc.gov/docs/ML1915/ML19156A452.pdf ; P-ETSS: https://vlab.noaa.gov/web/mdl/petss
- Open-Meteo Ensemble (WeatherNext 2, ECMWF, GEFS): https://open-meteo.com/en/docs/ensemble-api , https://open-meteo.com/en/docs/google-weathernext-api
- MCA, stabilitas kapal kecil (ombak pecah melebihi lebar kapal): https://assets.publishing.service.gov.uk/media/6697d3ba0808eaf43b50d15f/197-070_MCA_Stability_PV.pdf
- IMO MSC.1/Circ.1228: https://assets.publishing.service.gov.uk/media/5a7c77b040f0b626628ac45b/min357.pdf
- Kriteria kecuraman 0,04 untuk kecelakaan laut (MaxWave/JCOMM): https://www.researchgate.net/publication/225019592_Rogue_Waves_Results_of_the_MaxWave_Project
- Basarnas, 4.275 kecelakaan laut 2021-2025: https://mongabay.co.id/2026/09/18/ketika-krisis-iklim-tingkatkan-kerentanan-laut-dan-pesisir/
