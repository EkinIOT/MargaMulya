<?php

/*
 * Fitur pesisir Marga Mulya: deteksi banjir rob dan penilaian layak melaut.
 *
 * Prinsip (sama dengan SEMPAT): konservatif, setiap angka mencantumkan sumbernya,
 * dan data yang gagal dibaca TIDAK PERNAH menghasilkan status "aman".
 * Penjelasan lengkap metode dan sumber ada di docs/PESISIR.md.
 *
 * Koordinat bertanda PERKIRAAN belum dicek di lapangan. Ganti dengan titik survei.
 */
return [

    'zona_waktu' => 'Asia/Jakarta',

    // Pusat permukiman Desa Marga Mulya (PERKIRAAN, dekat Jl. Raya Tanjung Kait).
    'desa' => [
        'nama' => 'Desa Marga Mulya, Kec. Mauk, Kab. Tangerang',
        'lat' => (float) env('PESISIR_DESA_LAT', -6.030),
        'lon' => (float) env('PESISIR_DESA_LON', 106.520),
        // Arah hadap pantai (derajat, 0 = menghadap utara). Pantai utara Tangerang menghadap Laut Jawa.
        'arah_hadap_pantai' => (float) env('PESISIR_ARAH_PANTAI', 0),
    ],

    /*
    |--------------------------------------------------------------------------
    | Banjir rob
    |--------------------------------------------------------------------------
    */
    'rob' => [
        // Titik laut terdekat untuk muka air model (PERKIRAAN, sekitar 5 km lepas pantai).
        // Model pasang surut Open-Meteo beresolusi ~8 km, jadi titik di darat tidak punya nilai.
        'titik_laut' => [
            'lat' => (float) env('PESISIR_ROB_LAUT_LAT', -5.985),
            'lon' => (float) env('PESISIR_ROB_LAUT_LON', 106.520),
        ],
        // Titik sungai untuk debit GloFAS (Sungai Cimauk / Cidurian di sekitar Mauk, PERKIRAAN).
        'titik_sungai' => [
            'lat' => (float) env('PESISIR_ROB_SUNGAI_LAT', -6.040),
            'lon' => (float) env('PESISIR_ROB_SUNGAI_LON', 106.500),
        ],

        // Ambang rob TERKALIBRASI (meter, datum yang sama dengan model: MSL global Open-Meteo).
        // Kosong = belum dikalibrasi; sistem memakai ambang statistik relatif 92 hari terakhir.
        // Isi lewat `php artisan pesisir:kalibrasi-rob` dari kejadian rob nyata di desa,
        // atau lewat PUT /admin/pesisir. Nilai di tabel pengaturan mengalahkan nilai ini.
        'ambang_msl_m' => env('PESISIR_ROB_AMBANG_M') !== null ? (float) env('PESISIR_ROB_AMBANG_M') : null,

        // Selisih di atas ambang terkalibrasi untuk status AWAS (genangan lebih dari ±30 cm).
        'tambahan_awas_m' => 0.30,
        // Pita WASPADA di bawah ambang terkalibrasi (galat model di pesisir ± 10 cm).
        'pita_waspada_m' => 0.10,

        // Ambang statistik (persentil muka air harian maksimum 92 hari terakhir pada model yang sama).
        // BMKG menerbitkan peringatan rob Pesisir Utara Tangerang hampir tiap bulan pada beberapa hari
        // sekitar pasang tertinggi, jadi P85 (~14 hari teratas dari 92) dipakai sebagai WASPADA.
        // SIAGA hanya untuk ~2 hari tertinggi (P98): pasang purnama biasa yang berulang tiap ±2 minggu
        // tidak boleh selalu menjadi Siaga tanpa kalibrasi desa.
        'persentil_waspada' => 85,
        'persentil_siaga' => 98,
        'hari_klimatologi' => 92, // batas past_days Open-Meteo

        // Ambang dampak nasional NOAA (Sweet dkk. 2018, NOAA Tech. Rep. NOS CO-OPS 086), relatif terhadap MHHW:
        // minor ~0,5 m (banjir pasang/rob ringan), sedang ~0,8 m. Dipakai sebagai cek besaran di mode statistik.
        // Untuk pesisir yang turun cepat seperti utara Tangerang, rob nyata bisa terjadi di bawah ambang ini.
        'noaa_minor_di_atas_mhhw_m' => 0.5,
        'noaa_sedang_di_atas_mhhw_m' => 0.8,

        // Tide gauge real-time IOC Sea Level Monitoring Facility (kode stasiun, mis. stasiun BIG terdekat).
        // Kosong = tidak dipakai. Daftar stasiun: https://www.ioc-sealevelmonitoring.org/list.php?showall=all&country=Indonesia
        'ioc_stasiun' => env('PESISIR_IOC_STASIUN'),

        // Penurunan muka tanah (cm/tahun) untuk menggeser ambang terkalibrasi seiring waktu.
        // 0 = tidak digeser. Kosambi tercatat -8,6 cm/tahun (BIO Web of Conferences 2024); Mauk belum ada data.
        'penurunan_tanah_cm_per_tahun' => (float) env('PESISIR_ROB_SUBSIDENS', 0),

        // Komponen tambahan di atas muka air model.
        'kemiringan_pantai' => 0.005,   // pantai lumpur sangat landai (disipatif)
        'kedalaman_pantai_m' => 5.0,    // kedalaman rata-rata zona dekat pantai untuk wind setup
        'fetch_dekat_pantai_m' => 8000, // hanya bagian lebih kecil dari grid model (~8 km), agar tidak dihitung dua kali

        // Ketidakpastian muka air total (σ, meter) bila tidak ada tide gauge. NOAA P-Surge menganggap galat
        // berdistribusi normal (MAE = 0,8 σ). 0,15 m adalah ASUMSI untuk model global 8 km di pesisir dangkal;
        // bila PESISIR_IOC_STASIUN diisi, σ diukur dari tide gauge.
        'sigma_muka_air_m' => (float) env('PESISIR_ROB_SIGMA', 0.15),
        // Peluang melewati ambang desa yang sudah menaikkan status ke Waspada.
        'peluang_waspada' => 0.20,
        // Bagian non-pasang (model - pasang astronomis) yang dilaporkan sebagai alasan.
        'non_pasang_info_m' => 0.15,

        // Hujan majemuk (kategori harian BMKG: 20-50 sedang, 50-100 lebat, 100-150 sangat lebat, >150 ekstrem).
        'hujan_jendela_mm' => 20.0,     // jumlah hujan 6 jam sebelum s.d. 3 jam sesudah puncak pasang
        'hujan_harian_lebat_mm' => 50.0,
        // Debit sungai: kenaikan terhadap median 92 hari.
        'rasio_debit_tinggi' => 2.0,

        // Tipe pasang surut. Teluk Jakarta: campuran condong tunggal, Formzahl 2,68 (Admiralty, data 253 bulan).
        'formzahl' => 2.68,
    ],

    /*
    |--------------------------------------------------------------------------
    | Layak melaut
    |--------------------------------------------------------------------------
    */
    'melaut' => [
        // Daerah tangkap. Kapal > 5 GT Kab. Tangerang umumnya ke P. Lancang, P. Laki, P. Bokor, P. Pari.
        // Koordinat PERKIRAAN kecuali P. Pari (DPL-BM Pulau Pari, 5°52'10" LS 106°36'43" BT).
        // sisi_km: sisi petak persegi yang digambar di peta, berpusat di titik sampel. Ini perkiraan batas tampilan, bukan
        // batas resmi daerah tangkap; penilaiannya tetap dihitung di satu titik sampel (pusat petak).
        'zona' => [
            'pesisir' => [
                'nama' => 'Perairan dekat pantai Marga Mulya (hingga ±4 mil)',
                'lat' => -5.985, 'lon' => 106.520, 'sisi_km' => 5.5, 'kedalaman_m' => 8, 'durasi_jam' => 6,
                'alias' => ['pesisir', 'dekat pantai', 'pinggir', 'pantai', 'tanjung kait', 'dekat'],
            ],
            'pulau_laki' => [
                'nama' => 'Sekitar Pulau Laki',
                'lat' => -5.975, 'lon' => 106.545, 'sisi_km' => 5.5, 'kedalaman_m' => 15, 'durasi_jam' => 8,
                'alias' => ['laki', 'pulau laki'],
            ],
            'pulau_lancang' => [
                'nama' => 'Sekitar Pulau Lancang',
                'lat' => -5.930, 'lon' => 106.585, 'sisi_km' => 5.5, 'kedalaman_m' => 20, 'durasi_jam' => 10,
                'alias' => ['lancang', 'pulau lancang', 'bokor', 'pulau bokor'],
            ],
            'pulau_pari' => [
                'nama' => 'Sekitar Pulau Pari',
                'lat' => -5.8695, 'lon' => 106.6121, 'sisi_km' => 5.5, 'kedalaman_m' => 25, 'durasi_jam' => 12,
                'alias' => ['pari', 'pulau pari', 'seribu', 'kepulauan seribu', 'tengah'],
            ],
            // Laut lepas di depan Marga Mulya (tampil di peta prakiraan). Koordinat PERKIRAAN, belum disurvei: titik dipilih
            // di utara desa dengan jarak ±6, ±12, dan ±17 km, dua lajur (barat dan timur). Geser lat/lon bila di peta
            // ada area yang menyentuh daratan atau tidak sesuai daerah yang biasa dipakai nelayan.
            'dekat_barat' => [
                'nama' => 'Dekat pantai, sisi barat (depan Marga Mulya)', 'singkat' => 'Pantai barat', 'peta' => true,
                'lat' => -5.972, 'lon' => 106.495, 'sisi_km' => 5.5, 'kedalaman_m' => 8, 'durasi_jam' => 6,
                'alias' => ['dekat pantai barat', 'pantai barat'],
            ],
            'dekat_timur' => [
                'nama' => 'Dekat pantai, sisi timur (arah Tanjung Kait)', 'singkat' => 'Pantai timur', 'peta' => true,
                'lat' => -5.972, 'lon' => 106.545, 'sisi_km' => 5.5, 'kedalaman_m' => 8, 'durasi_jam' => 6,
                'alias' => ['dekat pantai timur', 'pantai timur'],
            ],
            'tengah_barat' => [
                'nama' => 'Perairan tengah, sisi barat', 'singkat' => 'Tengah barat', 'peta' => true,
                'lat' => -5.922, 'lon' => 106.495, 'sisi_km' => 5.5, 'kedalaman_m' => 12, 'durasi_jam' => 8,
                'alias' => ['perairan tengah barat', 'tengah barat'],
            ],
            'tengah_timur' => [
                'nama' => 'Perairan tengah, sisi timur', 'singkat' => 'Tengah timur', 'peta' => true,
                'lat' => -5.922, 'lon' => 106.545, 'sisi_km' => 5.5, 'kedalaman_m' => 12, 'durasi_jam' => 8,
                'alias' => ['perairan tengah timur', 'tengah timur'],
            ],
            'lepas_barat' => [
                'nama' => 'Laut lepas, sisi barat', 'singkat' => 'Lepas barat', 'peta' => true,
                'lat' => -5.872, 'lon' => 106.495, 'sisi_km' => 5.5, 'kedalaman_m' => 16, 'durasi_jam' => 10,
                'alias' => ['laut lepas barat', 'lepas barat'],
            ],
            'lepas_timur' => [
                'nama' => 'Laut lepas, sisi timur', 'singkat' => 'Lepas timur', 'peta' => true,
                'lat' => -5.872, 'lon' => 106.545, 'sisi_km' => 5.5, 'kedalaman_m' => 16, 'durasi_jam' => 10,
                'alias' => ['laut lepas timur', 'lepas timur'],
            ],
        ],
        'zona_bawaan' => 'pesisir',

        /*
         * Profil perahu. Batas BAHAYA mengikuti BMKG untuk perahu nelayan
         * (angin > 15 knot, gelombang > 1,25 m). Batas WASPADA gelombang memakai rumus panjang kapal
         * Jeong & Im (JMSE 2023) bila lebih ketat, atau 80% batas BMKG.
         */
        'perahu' => [
            'perahu' => [
                'nama' => 'Perahu motor tempel / di bawah 5 GT',
                'panjang_m' => 8.0,
                // Lebar dan kecepatan jelajah PERKIRAAN (perahu 5 GT PPI Cisolok: 7 x 1,5 x 1 m).
                'lebar_m' => 1.6,
                'kecepatan_kn' => 7.0,
                'angin_bahaya_kn' => 15.0,
                'gelombang_bahaya_m' => 1.25,
            ],
            'kapal_kecil' => [
                'nama' => 'Kapal ikan 5-10 GT',
                'panjang_m' => 12.0,
                'lebar_m' => 3.0,
                'kecepatan_kn' => 8.0,
                'angin_bahaya_kn' => 15.0,
                'gelombang_bahaya_m' => 1.25,
            ],
            'kapal_sedang' => [
                'nama' => 'Kapal ikan 10-30 GT',
                'panjang_m' => 16.0,
                'lebar_m' => 4.0,
                'kecepatan_kn' => 9.0,
                // BMKG tidak memberi batas khusus kapal ikan > 10 GT; dipakai batas kapal tongkang
                // (angin > 16 knot, gelombang > 1,5 m) sebagai PENDEKATAN.
                'angin_bahaya_kn' => 16.0,
                'gelombang_bahaya_m' => 1.5,
            ],
        ],
        'perahu_bawaan' => 'perahu',

        // Skala Beaufort (WMO): 11 knot = awal skala 4 (banyak buih putih), 17 = skala 5, 22 = skala 6.
        'angin_waspada_kn' => 11.0,
        'hembusan_waspada_kn' => 17.0,
        'hembusan_bahaya_kn' => 22.0,
        // Ketidakstabilan udara (J/kg) untuk potensi badai petir bila disertai hujan.
        'cape_waspada' => 1500.0,
        'hujan_waspada_mm_jam' => 10.0,
        'jarak_pandang_waspada_m' => 1000.0,
        'jarak_pandang_bahaya_m' => 200.0,
        'arus_waspada_kn' => 2.0,
        // Kecuraman Hs/L >= 0,04: acuan kecelakaan laut kriteria JCOMM/MaxWave (Rosenthal & Lehner 2008), dipakai INCOIS SVAS.
        'kecuraman_waspada' => 0.04,
        'beda_arah_silang_derajat' => 60.0,
        // Laut cepat memburuk: ombak angin naik >= 0,3 m DAN >= 50% dalam 6 jam (pilihan kami; INCOIS tidak memublikasikan ambangnya).
        'naik_ombak_6jam_m' => 0.3,
        'naik_ombak_6jam_rasio' => 0.5,
        // Ensembel multi-model: ECMWF IFS (51 anggota), Google DeepMind WeatherNext 2 (64, AI), NOAA GEFS (31).
        // Tiap model diberi bobot sama (bukan per anggota) agar model beranggota banyak tidak mendominasi.
        'model_ensembel' => ['ecmwf_ifs025', 'google_weathernext2_ensemble', 'gfs025'],
        // Ombak pecah setinggi lebar perahu bisa membalikkan perahu < 24 m (pedoman stabilitas MCA Inggris).
        // Waspada bila diperkirakan >= 1 ombak seperti itu saat laut berbuih/curam selama melaut.
        'ombak_lebar_waspada_jumlah' => 1.0,
        // IMO MSC.1/Circ.1228: ombak dari belakang, kurangi kecepatan di bawah 1,8·√L/cos(180°−α) knot.
        'buritan_sudut_min' => 135.0,
        'buritan_hs_min_m' => 0.4,
        'buritan_panjang_gelombang_min_rasio' => 0.8,
        // Peluang ensembel angin melewati batas BMKG.
        'peluang_waspada' => 0.20,
        'peluang_bahaya' => 0.50,
        // Beda tinggi gelombang antarmodel yang dianggap "tidak sepakat".
        'beda_model_gelombang_m' => 0.5,
        // Muka air minimum di muara agar perahu bisa keluar-masuk (m, datum model). Kosong = tidak dicek.
        'batas_surut_muara_m' => env('PESISIR_BATAS_SURUT_MUARA_M') !== null ? (float) env('PESISIR_BATAS_SURUT_MUARA_M') : null,
        // Gempa bertanda potensi tsunami dalam radius ini (km) dan waktu ini (jam) -> jangan melaut.
        'radius_tsunami_km' => 600.0,
        'radius_info_gempa_km' => 300.0,
        'umur_gempa_jam' => 3.0,
    ],

    /*
    |--------------------------------------------------------------------------
    | Sumber data
    |--------------------------------------------------------------------------
    */
    'sumber' => [
        'timeout_detik' => (float) env('PESISIR_TIMEOUT', 8),
        'cache_menit' => (int) env('PESISIR_CACHE_MENIT', 15),
        'open_meteo_marine' => env('PESISIR_URL_MARINE', 'https://marine-api.open-meteo.com/v1/marine'),
        'open_meteo_cuaca' => env('PESISIR_URL_CUACA', 'https://api.open-meteo.com/v1/forecast'),
        'open_meteo_ensembel' => env('PESISIR_URL_ENSEMBEL', 'https://ensemble-api.open-meteo.com/v1/ensemble'),
        'open_meteo_banjir' => env('PESISIR_URL_BANJIR', 'https://flood-api.open-meteo.com/v1/flood'),
        // Gempa terbaru BMKG (sama dengan SEMPAT).
        'bmkg_gempa' => env('PESISIR_URL_GEMPA', 'https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json'),
        // Prakiraan BMKG wilayah Perairan Utara Tangerang (kode P.I.01 di bmkg.go.id/cuaca/maritim).
        // Alamat JSON publik ini BELUM terverifikasi dari server pengembang; kosongkan untuk mematikan.
        'bmkg_maritim' => env('PESISIR_URL_BMKG_MARITIM', 'https://peta-maritim.bmkg.go.id/public_api/perairan/P.I.01_Perairan%20Utara%20Tangerang.json'),
        'user_agent' => 'MargaMulya/1.0 (situs desa; atribusi BMKG dan Open-Meteo)',
    ],
];
