# Validasi teknis fitur pesisir (rob dan layak melaut)

Dibuat otomatis oleh `php tools/validasi_pesisir.php --tulis` pada 2026-11-28.
Data uji: deret per jam **sintetis berlabel** dengan bentuk yang sama seperti respons Open-Meteo/BMKG. Angka ini membuktikan
aturan bekerja sesuai rancangan; ketepatan di lapangan perlu diukur dengan kejadian nyata (laporan rob warga, catatan
kecelakaan perahu, tide gauge).

## 1. Layak melaut: satu skenario per indikator (26/26 lulus)

Perahu motor tempel < 5 GT (8 m), perairan dekat pantai, berangkat 04.00 WIB selama 8 jam.

| Skenario                                                                 | Harapan            | Hasil              | Indikator pemicu                                                                                                                       | Status |
| ------------------------------------------------------------------------ | ------------------ | ------------------ | -------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| Tenang: angin 6 kn, gelombang 0,4 m                                      | LAYAK MELAUT       | LAYAK MELAUT       | -                                                                                                                                      | lulus  |
| Angin 13 kn (Beaufort 4, di bawah batas BMKG)                            | HATI-HATI          | HATI-HATI          | Kecepatan angin                                                                                                                        | lulus  |
| Angin 18 kn (> 15 kn batas BMKG perahu nelayan)                          | TIDAK LAYAK MELAUT | TIDAK LAYAK MELAUT | Kecepatan angin, Hembusan angin                                                                                                        | lulus  |
| Hembusan 24 kn walau angin rata-rata 10 kn                               | TIDAK LAYAK MELAUT | TIDAK LAYAK MELAUT | Hembusan angin                                                                                                                         | lulus  |
| Gelombang 1,0 m (di atas batas panjang kapal 8 m Jeong & Im)             | HATI-HATI          | HATI-HATI          | Tinggi gelombang, Ombak dari belakang saat pulang                                                                                      | lulus  |
| Gelombang 1,5 m (> 1,25 m batas BMKG)                                    | TIDAK LAYAK MELAUT | TIDAK LAYAK MELAUT | Tinggi gelombang, Ombak dari belakang saat pulang                                                                                      | lulus  |
| Ombak pendek curam 0,7 m periode 3 s                                     | HATI-HATI          | HATI-HATI          | Kecuraman gelombang                                                                                                                    | lulus  |
| Gelombang silang (beda arah 120 derajat)                                 | HATI-HATI          | HATI-HATI          | Gelombang silang                                                                                                                       | lulus  |
| Arus 2,5 knot                                                            | HATI-HATI          | HATI-HATI          | Arus laut                                                                                                                              | lulus  |
| Badai petir jam ke-5 (kode WMO 95)                                       | TIDAK LAYAK MELAUT | TIDAK LAYAK MELAUT | Badai petir                                                                                                                            | lulus  |
| Udara labil CAPE 2000 J/kg + hujan                                       | HATI-HATI          | HATI-HATI          | Badai petir                                                                                                                            | lulus  |
| Jarak pandang 150 m (kabut/hujan deras)                                  | TIDAK LAYAK MELAUT | TIDAK LAYAK MELAUT | Jarak pandang                                                                                                                          | lulus  |
| Ensembel: 30% skenario angin > batas                                     | HATI-HATI          | HATI-HATI          | Peluang angin kencang (ensembel multi-model)                                                                                           | lulus  |
| Ensembel: 60% skenario angin > batas                                     | TIDAK LAYAK MELAUT | TIDAK LAYAK MELAUT | Peluang angin kencang (ensembel multi-model)                                                                                           | lulus  |
| Ensembel multi-model: ECMWF 60%, WeatherNext 0%, GEFS 0% (rata-rata 20%) | HATI-HATI          | HATI-HATI          | Peluang angin kencang (ensembel multi-model)                                                                                           | lulus  |
| Ensembel multi-model: ketiga model 60%                                   | TIDAK LAYAK MELAUT | TIDAK LAYAK MELAUT | Peluang angin kencang (ensembel multi-model)                                                                                           | lulus  |
| Ombak 0,9 m periode 3,5 s: ombak > lebar perahu 1,6 m saat laut curam    | HATI-HATI          | HATI-HATI          | Kecuraman gelombang, Ombak pecah setinggi lebar perahu                                                                                 | lulus  |
| Pulang membelakangi ombak 1,0 m dari utara (IMO MSC.1/Circ.1228)         | HATI-HATI          | HATI-HATI          | Tinggi gelombang, Ombak dari belakang saat pulang                                                                                      | lulus  |
| Dua model gelombang tidak sepakat (0,4 vs 1,0 m)                         | HATI-HATI          | HATI-HATI          | Tinggi gelombang, Ombak dari belakang saat pulang, Kesepakatan model gelombang                                                         | lulus  |
| Model pembanding 1,4 m (dipakai yang tertinggi)                          | TIDAK LAYAK MELAUT | TIDAK LAYAK MELAUT | Tinggi gelombang, Kecuraman gelombang, Ombak pecah setinggi lebar perahu, Ombak dari belakang saat pulang, Kesepakatan model gelombang | lulus  |
| Laut cepat memburuk: ombak angin 0,3 -> 0,9 m dalam 6 jam                | HATI-HATI          | HATI-HATI          | Laut cepat memburuk                                                                                                                    | lulus  |
| BMKG: gelombang sedang 1,25-2,5 m                                        | TIDAK LAYAK MELAUT | TIDAK LAYAK MELAUT | Prakiraan resmi BMKG                                                                                                                   | lulus  |
| Gempa berpotensi tsunami 200 km dari desa                                | TIDAK LAYAK MELAUT | TIDAK LAYAK MELAUT | Gempa dan tsunami (BMKG)                                                                                                               | lulus  |
| Data gelombang tidak terbaca, angin tenang                               | HATI-HATI          | HATI-HATI          | -                                                                                                                                      | lulus  |
| Semua data tidak terbaca                                                 | BELUM BISA DINILAI | BELUM BISA DINILAI | -                                                                                                                                      | lulus  |
| Tenang saat berangkat, angin 20 kn mulai jam ke-6                        | TIDAK LAYAK MELAUT | TIDAK LAYAK MELAUT | Kecepatan angin                                                                                                                        | lulus  |

Saran waktu (kondisi memburuk jam ke-6 dan jam berangkat yang lebih tenang): lulus.

## 2. Uji monotonik acak

300 rencana acak (angin 2-20 knot, gelombang 0,1-1,8 m, periode 3-9 detik). Untuk tiap rencana, angin atau gelombang
dinaikkan sedikit; keputusan tidak boleh menjadi lebih aman. Pelanggaran: **0 dari 600 perbandingan**.

## 3. Banjir rob (13/13 lulus)

Muka air sintetis 92 hari + 7 hari, pasang campuran condong tunggal (K1, O1 dominan; M2 kecil).

| Skenario                                                                                      | Harapan         | Hasil           | Mode         | Status |
| --------------------------------------------------------------------------------------------- | --------------- | --------------- | ------------ | ------ |
| Pasang perbani: 7 hari ke depan 15 cm lebih rendah                                            | Aman            | Aman            | statistik    | lulus  |
| Pasang biasa tanpa anomali (di bawah P85)                                                     | Aman            | Aman            | statistik    | lulus  |
| Anomali +0,25 m di puncak pasang                                                              | Siaga           | Siaga           | statistik    | lulus  |
| Hujan lebat 60 mm/hari saat pasang di atas median                                             | Waspada         | Waspada         | statistik    | lulus  |
| Anomali +0,25 m + hujan 30 mm saat pasang                                                     | Awas            | Awas            | statistik    | lulus  |
| Anomali +0,9 m (> MHHW + 0,8 m, ambang sedang NOAA)                                           | Awas            | Awas            | statistik    | lulus  |
| Peringatan BMKG aktif saat pasang perbani                                                     | Waspada         | Waspada         | statistik    | lulus  |
| Peringatan BMKG aktif + anomali +0,25 m                                                       | Awas            | Awas            | statistik    | lulus  |
| Terkalibrasi: puncak 5 cm di bawah ambang desa                                                | Waspada         | Waspada         | terkalibrasi | lulus  |
| Terkalibrasi: puncak 10 cm di atas ambang desa                                                | Siaga           | Siaga           | terkalibrasi | lulus  |
| Terkalibrasi: puncak 40 cm di atas ambang desa                                                | Awas            | Awas            | terkalibrasi | lulus  |
| Tide gauge: air teramati 25 cm di atas model (koreksi meluruh 12 jam, puncak berikut +24 jam) | Aman / Waspada  | Aman            | statistik    | lulus  |
| Data muka air tidak terbaca                                                                   | Tidak diketahui | Tidak diketahui | astronomis   | lulus  |

## 4. Astronomi terhadap kejadian yang diketahui

| Kejadian                             | Waktu acuan          | Syzygy terhitung | Selisih | Bersamaan perigee | Status |
| ------------------------------------ | -------------------- | ---------------- | ------- | ----------------- | ------ |
| Gerhana matahari cincin (bulan baru) | 2026-02-17 12:12 UTC | Bulan baru       | 0,1 jam | tidak             | lulus  |
| Gerhana bulan total (purnama)        | 2026-03-03 11:33 UTC | Purnama          | 0,1 jam | tidak             | lulus  |
| Super New Moon peringatan rob BMKG   | 2026-07-14 09:44 UTC | Bulan baru       | 0,0 jam | ya                | lulus  |

Super New Moon 14 Juli 2026 adalah pemicu peringatan rob BMKG 8-22 Juli 2026; sistem juga menghitungnya bertepatan dengan perigee.

## 5. Pemahaman pesan nelayan (5/5 lulus)

Waktu acuan: Minggu 29 Nov 2026, 16.00 WIB.

| Pesan                                                 | Berangkat                | Durasi (jam) | Perahu      | Daerah        | Topik     | Status |
| ----------------------------------------------------- | ------------------------ | ------------ | ----------- | ------------- | --------- | ------ |
| besok subuh aman melaut ke pulau laki? perahu 3 GT    | Senin 30 Nov, 04.00 WIB  | -            | perahu      | pulau_laki    | melaut    | lulus  |
| jam 4 pagi berangkat, pulang jam 12 siang, kapal 7 gt | Senin 30 Nov, 04.00 WIB  | 8            | kapal_kecil | -             | melaut    | lulus  |
| nanti malam ombaknya tinggi ga di pulau pari          | Minggu 29 Nov, 19.00 WIB | -            | -           | pulau_pari    | gelombang | lulus  |
| ada rob ga 3 hari ini?                                | Minggu 29 Nov, 16.00 WIB | -            | -           | -             | rob       | lulus  |
| lusa jam 3 sore ke lancang 10 jam                     | Selasa 1 Des, 15.00 WIB  | 10           | -           | pulau_lancang | melaut    | lulus  |
