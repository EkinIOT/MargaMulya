<?php

namespace Database\Seeders;

use App\Models\Agenda;
use App\Models\Berita;
use App\Models\DataKelompok;
use App\Models\DestinasiWisata;
use App\Models\Galeri;
use App\Models\Kegiatan;
use App\Models\Pengaturan;
use App\Models\ProdukUmkm;
use App\Support\KontenDesa;
use Illuminate\Database\Seeder;

class KontenDesaSeeder extends Seeder
{
    /**
     * Isi awal berita, agenda, galeri, dan profil desa.
     * Berita bersumber dari kegiatan publik yang dicantumkan sumbernya. Agenda, visi misi,
     * dan perangkat adalah Data Contoh sampai Pemerintah Desa mengisinya lewat /admin.
     */
    public function run(): void
    {
        $this->berita();
        $this->agenda();
        $this->galeri();
        $this->produkUmkm();
        $this->destinasiWisata();
        $this->profil();
        $this->kegiatan();
        $this->dataDesa();
    }

    private function berita(): void
    {
        $daftar = [
            [
                'judul' => 'Greener Day di Pantai Madhato',
                'kategori' => 'Lingkungan',
                'tanggal' => '2026-08-15',
                'ringkasan' => 'Aksi Greener Day menggabungkan penanaman 1.000 bibit mangrove dengan bersih-bersih pantai bersama relawan.',
                'isi' => "Kegiatan Greener Day berlangsung di Pantai Madhato, Desa Marga Mulya. Relawan menanam 1.000 bibit mangrove, lalu membersihkan sampah di sepanjang pantai.\n\nKegiatan ini melanjutkan penanaman 1.000 bibit pada April 2025, sehingga jumlah bibit yang ditanam dalam dua aksi tersebut menjadi 2.000.",
                'sumber' => 'TFI, TFI Student Community, dan Telkomsigma',
                'gambar' => 'kabarMangrove',
            ],
            [
                'judul' => 'Katalog produk UMKM Mak-Pin diluncurkan',
                'kategori' => 'UMKM',
                'tanggal' => '2025-09-06',
                'ringkasan' => 'Katalog digital disusun untuk membantu pelaku usaha desa memperkenalkan produknya ke pembeli yang lebih luas.',
                'isi' => "Katalog produk Mak-Pin diluncurkan sebagai bagian dari pendampingan pemasaran digital bagi pelaku usaha di Desa Marga Mulya.\n\nPendampingan ini menyasar anggota PKK dan pemuda desa yang ingin memasarkan produk secara daring.",
                'sumber' => 'Program pengabdian Universitas Mercu Buana',
                'gambar' => 'kabarUmkm',
            ],
            [
                'judul' => 'Bale dan 14 warung Pantai Pasir Putih dicat ulang',
                'kategori' => 'Wisata',
                'tanggal' => '2025-08-30',
                'ringkasan' => 'Warga dan mahasiswa bergotong royong merapikan kawasan wisata pantai.',
                'isi' => "Selama dua hari, bale dan 14 warung di kawasan Pantai Pasir Putih dicat ulang bersama warga.\n\nKegiatan ini bagian dari program pengabdian yang juga mendampingi 12 pelaku UMKM desa.",
                'sumber' => 'Program SENANDUNG, Universitas Pembangunan Jaya',
                'gambar' => 'kabarPantai',
            ],
        ];

        foreach ($daftar as $data) {
            Berita::firstOrCreate(['judul' => $data['judul']], $data + ['diterbitkan' => true, 'data_contoh' => false]);
        }
    }

    private function agenda(): void
    {
        $daftar = [
            ['judul' => 'Kerja bakti bersih pantai', 'tanggal' => '2026-12-13', 'waktu' => '07.00 – 10.00 WIB', 'tempat' => 'Pesisir Desa Marga Mulya', 'kategori' => 'Lingkungan'],
            ['judul' => 'Pelatihan foto produk untuk pelaku UMKM', 'tanggal' => '2026-12-19', 'waktu' => '13.00 – 15.00 WIB', 'tempat' => 'Kantor Desa Marga Mulya', 'kategori' => 'UMKM'],
        ];

        foreach ($daftar as $data) {
            Agenda::firstOrCreate(['judul' => $data['judul']], $data + ['diterbitkan' => true, 'data_contoh' => true]);
        }

        // Kegiatan yang sudah berlangsung. Angka dan sumbernya dari catatan TFI, bukan Data Contoh.
        $arsip = [
            [
                'judul' => 'Penanaman 1.000 bibit mangrove',
                'tanggal' => '2025-04-24',
                'tempat' => 'Pesisir Desa Marga Mulya',
                'kategori' => 'Lingkungan',
                'gambar' => 'jejakPenanaman',
                'hasil' => 'Dilakukan bersama 100 relawan.',
                'sumber' => 'TFI',
                'jejak_hijau' => true,
                'jumlah_bibit' => 1000,
            ],
            [
                'judul' => 'Greener Day di Pantai Madhato',
                'tanggal' => '2026-08-15',
                'tempat' => 'Pantai Madhato',
                'kategori' => 'Lingkungan',
                'gambar' => 'kabarMangrove',
                'hasil' => 'Disertai bersih-bersih pantai.',
                'sumber' => 'TFI, TFISC, Telkomsigma',
                'jejak_hijau' => true,
                'jumlah_bibit' => 1000,
            ],
        ];

        foreach ($arsip as $data) {
            Agenda::firstOrCreate(['judul' => $data['judul']], $data + ['diterbitkan' => true, 'data_contoh' => false]);
        }
    }

    /**
     * Tiga produk contoh dengan foto ilustrasi. Nama usaha dan nomor WhatsApp sengaja kosong:
     * tombol pesan tetap nonaktif sampai pelaku UMKM mengisinya lewat /admin/produk-umkm.
     */
    private function produkUmkm(): void
    {
        $daftar = [
            [
                'nama' => 'Kerajinan Batok Kelapa',
                'kategori' => 'Kerajinan',
                'harga' => 85000,
                'satuan_harga' => 'per buah',
                'deskripsi' => 'Tas dan wadah dari batok kelapa.',
                'gambar' => 'produkBatok',
                'unggulan' => true,
            ],
            [
                'nama' => 'Kerupuk Ikan Pesisir',
                'kategori' => 'Pangan',
                'harga' => 15000,
                'satuan_harga' => 'per bungkus',
                'deskripsi' => 'Kerupuk ikan gurih, siap goreng.',
                'gambar' => 'produkKerupuk',
                'unggulan' => false,
            ],
            [
                'nama' => 'Tas Anyaman',
                'kategori' => 'Kerajinan',
                'harga' => 65000,
                'satuan_harga' => 'per buah',
                'deskripsi' => 'Tas anyaman tangan, ringan dan kuat.',
                'gambar' => 'produkAnyaman',
                'unggulan' => false,
            ],
        ];

        foreach ($daftar as $urutan => $data) {
            ProdukUmkm::firstOrCreate(
                ['nama' => $data['nama']],
                $data + ['urutan' => $urutan + 1, 'diterbitkan' => true, 'data_contoh' => true],
            );
        }
    }

    /**
     * Satu destinasi yang punya sumber: bale dan 14 warung di Pantai Pasir Putih, dicat ulang
     * warga dan mahasiswa pada 29 sampai 30 Agustus 2025. Koordinat sengaja kosong sampai dicek
     * di lapangan. Setelah diisi di /admin/destinasi-wisata, penandanya muncul di peta.
     */
    private function destinasiWisata(): void
    {
        DestinasiWisata::firstOrCreate(
            ['nama' => 'Pantai Pasir Putih'],
            [
                'kategori' => 'Pantai',
                'ringkasan' => 'Pantai dengan bale dan 14 warung di pesisir Desa Marga Mulya.',
                'deskripsi' => "Kawasan Pantai Pasir Putih memiliki bale dan 14 warung. Pada 29–30 Agustus 2025 warga dan mahasiswa bergotong royong mengecat ulang bale dan warung tersebut.\n\nData jumlah pengunjung akan ditampilkan setelah Pemerintah Desa menyerahkan data resmi.",
                'gambar' => 'kabarPantai',
                'alamat' => 'Desa Marga Mulya, Kec. Mauk, Kab. Tangerang, Banten',
                'fasilitas' => "Bale\n14 warung",
                'urutan' => 1,
                'diterbitkan' => true,
                'data_contoh' => false,
            ],
        );
    }

    private function galeri(): void
    {
        $daftar = [
            ['kantorDesa', 'Kantor Desa', 'Kantor Desa Marga Mulya'],
            ['heroMangrove', 'Lingkungan', 'Sungai berkelok di antara hutan mangrove'],
            ['potensiMangrove', 'Lingkungan', 'Rumpun mangrove muda di tepi pantai'],
            ['jejakPenanaman', 'Lingkungan', 'Penanaman bibit mangrove saat air surut'],
            ['kabarMangrove', 'Lingkungan', 'Lorong sungai di bawah kanopi mangrove'],
            ['potensiPerahu', 'Pesisir', 'Perahu nelayan tertambat di laut dangkal'],
            ['kabarPantai', 'Pesisir', 'Perahu nelayan beristirahat di pantai saat senja'],
            ['potensiTempurung', 'UMKM', 'Kerajinan dari tempurung kelapa'],
            ['produkBatok', 'UMKM', 'Tas tangan dari batok kelapa'],
            ['produkKerupuk', 'UMKM', 'Kerupuk ikan dijemur di tampah'],
            ['produkAnyaman', 'UMKM', 'Tas dan topi anyaman'],
            ['kabarUmkm', 'UMKM', 'Detail anyaman bambu'],
        ];

        foreach ($daftar as $urutan => [$gambar, $kategori, $keterangan]) {
            Galeri::firstOrCreate(
                ['gambar' => $gambar],
                ['kategori' => $kategori, 'keterangan' => $keterangan, 'urutan' => $urutan + 1, 'diterbitkan' => true],
            );
        }
    }

    /**
     * Sambutan contoh. Isinya sengaja umum, tanpa angka atau klaim, dan ditandai Data Contoh
     * sampai Kepala Desa menyerahkan sambutan resmi.
     */
    private const SAMBUTAN_CONTOH = "Assalamu'alaikum warahmatullahi wabarakatuh, salam sejahtera bagi kita semua.\n\nPuji syukur kita panjatkan atas terbitnya situs resmi Desa Marga Mulya. Situs ini kami harapkan menjadi pintu bagi warga untuk mengetahui kabar desa, jadwal kegiatan, dan layanan yang tersedia, tanpa harus datang ke kantor desa lebih dulu.\n\nDesa kita menyimpan banyak kekayaan, dari pantai dan pesisir, hasil laut dan kelapa, sampai usaha rumahan warga. Melalui situs ini kami ingin kekayaan itu lebih dikenal, dan usaha warga mudah ditemui oleh calon pembeli.\n\nKami mengajak seluruh warga ikut menjaga lingkungan, menyampaikan saran, dan terlibat dalam kegiatan desa. Desa yang maju dibangun bersama.\n\nWassalamu'alaikum warahmatullahi wabarakatuh.";

    private const SEJARAH_AWAL = "Desa Marga Mulya di Kecamatan Mauk, Kabupaten Tangerang, terbentuk pada 28 September 1983 melalui pemekaran dari Desa Ketapang. Tanggal itu kini diperingati warga sebagai hari ulang tahun desa. Pada 2025 desa merayakan HUT ke-42.\n\nNama Marga Mulya dipilih melalui musyawarah. Marga berarti kelompok atau keturunan, sedangkan Mulya berarti baik. Nama ini mengandung harapan agar masyarakatnya hidup rukun dan sejahtera.\n\nRingkasan ini disusun dari pemberitaan publik dan belum menjadi naskah resmi. Pemerintah Desa dapat menggantinya dengan naskah sendiri lewat CMS.";

    /** @var array{date: string, title: string, source: string} */
    private const TONGGAK_PEMEKARAN = [
        'date' => '28 September 1983',
        'title' => 'Desa Marga Mulya terbentuk dari pemekaran Desa Ketapang',
        'source' => 'Banten Ekspres, 28 September 2025',
    ];

    /**
     * Kegiatan contoh untuk memperlihatkan cara kerja bukti dokumentasi di Transparansi.
     * Semua angka dan foto adalah Data Contoh, bukan kegiatan atau anggaran Desa Marga Mulya.
     */
    /**
     * Grafik data desa. Semua Data Contoh sampai Pemerintah Desa menyerahkan data resmi.
     * Tidak menimpa grafik yang sudah ada (dicocokkan lewat judul), jadi aman dijalankan ulang.
     */
    private function dataDesa(): void
    {
        $daftar = [
            ['C. Kependudukan dan angkatan kerja', 'Penduduk menurut jenis kelamin', 'jiwa', [
                ['Laki-laki', 4290], ['Perempuan', 4159],
            ]],
            ['C. Kependudukan dan angkatan kerja', 'Penduduk menurut kelompok umur', 'jiwa', [
                ['0–14', 2230], ['15–29', 2150], ['30–44', 1900], ['45–59', 1390], ['60+', 779],
            ]],
            ['C. Kependudukan dan angkatan kerja', 'Warga bekerja menurut jenis pekerjaan', 'orang', [
                ['Nelayan', 1180], ['Petani dan petambak', 940], ['Wiraswasta', 610], ['Pekerja lepas', 520], ['Lainnya', 390],
            ]],
            ['E. Pendidikan', 'Warga dewasa menurut pendidikan terakhir', 'orang', [
                ['Tidak/belum sekolah', 690], ['SD', 2310], ['SMP', 1640], ['SMA/SMK', 1520], ['Diploma/S1', 310],
            ]],
        ];

        foreach ($daftar as $urutan => [$kategori, $judul, $satuan, $baris]) {
            $kelompok = DataKelompok::firstOrCreate(
                ['judul' => $judul],
                ['kategori' => $kategori, 'satuan' => $satuan, 'urutan' => $urutan, 'diterbitkan' => true, 'data_contoh' => true],
            );

            if ($kelompok->wasRecentlyCreated) {
                foreach ($baris as $i => [$label, $nilai]) {
                    $kelompok->baris()->create(['label' => $label, 'nilai' => $nilai, 'urutan' => $i]);
                }
            }
        }
    }

    private function kegiatan(): void
    {
        $daftar = [
            [
                'judul' => 'Penataan kawasan Pantai Pasir Putih',
                'bidang' => 'Pelaksanaan Pembangunan Desa',
                'lokasi' => 'Pantai Pasir Putih',
                'deskripsi' => 'Contoh uraian kegiatan: penataan bale dan warung pantai agar nyaman dikunjungi warga dan wisatawan.',
                'sumber_dana' => 'Dana Desa',
                'anggaran' => 150_000_000,
                'realisasi' => 142_500_000,
                'status' => 'selesai',
                'mulai' => '2026-06-02',
                'selesai' => '2026-08-20',
                'foto' => [
                    ['tahap' => 'sebelum', 'gambar' => 'kabarPantai', 'keterangan' => 'Contoh foto kondisi sebelum pengerjaan', 'tanggal' => '2026-06-02'],
                    ['tahap' => 'sesudah', 'gambar' => 'potensiPerahu', 'keterangan' => 'Contoh foto hasil setelah pengerjaan', 'tanggal' => '2026-08-20'],
                ],
            ],
            [
                'judul' => 'Penanaman mangrove di sempadan pantai',
                'bidang' => 'Pelaksanaan Pembangunan Desa',
                'lokasi' => 'Pesisir utara desa',
                'deskripsi' => 'Contoh uraian kegiatan: penanaman bibit mangrove bersama relawan dan warga untuk menahan abrasi.',
                'sumber_dana' => 'Alokasi Dana Desa',
                'anggaran' => 45_000_000,
                'realisasi' => 20_000_000,
                'status' => 'berjalan',
                'mulai' => '2026-09-01',
                'selesai' => null,
                'foto' => [
                    ['tahap' => 'sebelum', 'gambar' => 'potensiMangrove', 'keterangan' => 'Contoh foto lokasi sebelum penanaman', 'tanggal' => '2026-09-01'],
                    ['tahap' => 'proses', 'gambar' => 'jejakPenanaman', 'keterangan' => 'Contoh foto penanaman bibit saat air surut', 'tanggal' => '2026-10-10'],
                ],
            ],
            [
                'judul' => 'Perawatan dan pengecatan Kantor Desa',
                'bidang' => 'Penyelenggaraan Pemerintahan Desa',
                'lokasi' => 'Kantor Desa Marga Mulya',
                'deskripsi' => 'Contoh uraian kegiatan: perawatan bangunan kantor desa agar pelayanan warga tetap nyaman.',
                'sumber_dana' => 'Pendapatan Asli Desa',
                'anggaran' => 35_000_000,
                'realisasi' => 35_000_000,
                'status' => 'selesai',
                'mulai' => '2026-03-09',
                'selesai' => '2026-03-27',
                'foto' => [
                    ['tahap' => 'sesudah', 'gambar' => 'kantorDesa', 'keterangan' => 'Contoh foto kantor desa setelah dirawat', 'tanggal' => '2026-03-27'],
                ],
            ],
            [
                'judul' => 'Pelatihan pengemasan produk UMKM',
                'bidang' => 'Pemberdayaan Masyarakat',
                'lokasi' => 'Balai desa',
                'deskripsi' => 'Contoh uraian kegiatan: pelatihan pengemasan dan foto produk bagi pelaku UMKM desa. Dokumentasi akan ditambahkan setelah kegiatan berlangsung.',
                'sumber_dana' => 'Dana Desa',
                'anggaran' => 25_000_000,
                'realisasi' => 0,
                'status' => 'direncanakan',
                'mulai' => '2026-12-05',
                'selesai' => null,
                'foto' => [],
            ],
        ];

        foreach ($daftar as $data) {
            $foto = $data['foto'];
            unset($data['foto']);

            $kegiatan = Kegiatan::firstOrCreate(
                ['judul' => $data['judul']],
                $data + ['diterbitkan' => true, 'data_contoh' => true],
            );

            if ($kegiatan->wasRecentlyCreated) {
                foreach ($foto as $urutan => $f) {
                    $kegiatan->foto()->create($f + ['urutan' => $urutan]);
                }
            }
        }
    }

    private function profil(): void
    {
        $awal = [
            'visi' => 'Terwujudnya Desa Marga Mulya yang maju, mandiri, dan lestari, dengan pelayanan yang terbuka bagi seluruh warga.',
            'visi_data_contoh' => true,
            'misi' => [
                'Meningkatkan mutu pelayanan administrasi yang cepat, mudah, dan terbuka.',
                'Menjaga kawasan pesisir dan mangrove bersama warga.',
                'Mengembangkan usaha warga dan produk unggulan desa.',
                'Membuka ruang partisipasi warga dalam perencanaan pembangunan.',
            ],
            'sambutan_naskah' => self::SAMBUTAN_CONTOH,
            'sambutan_nama' => null,
            'sambutan_data_contoh' => true,
            'sejarah_naskah' => self::SEJARAH_AWAL,
            'sejarah_timeline' => [
                self::TONGGAK_PEMEKARAN,
                ['date' => '24 April 2025', 'title' => 'Penanaman 1.000 bibit mangrove', 'source' => 'TFI'],
                ['date' => '29–30 Agustus 2025', 'title' => 'Bale dan 14 warung Pantai Pasir Putih dicat ulang bersama warga', 'source' => 'Program SENANDUNG, Universitas Pembangunan Jaya'],
                ['date' => '6 September 2025', 'title' => 'Peluncuran katalog produk UMKM Mak-Pin', 'source' => 'Program pengabdian Universitas Mercu Buana'],
                ['date' => '15 Agustus 2026', 'title' => 'Greener Day: 1.000 bibit mangrove dan bersih-bersih pantai', 'source' => 'TFI, TFI Student Community, dan Telkomsigma'],
            ],
            // Susunan jabatan umum. Nama pejabat menunggu data dari Pemerintah Desa.
            'perangkat' => [
                ['kelompok' => 'Pimpinan', 'jabatan' => 'Kepala Desa', 'nama' => null],
                ['kelompok' => 'Pimpinan', 'jabatan' => 'Sekretaris Desa', 'nama' => null],
                ['kelompok' => 'Kepala Urusan', 'jabatan' => 'Tata Usaha dan Umum', 'nama' => null],
                ['kelompok' => 'Kepala Urusan', 'jabatan' => 'Keuangan', 'nama' => null],
                ['kelompok' => 'Kepala Urusan', 'jabatan' => 'Perencanaan', 'nama' => null],
                ['kelompok' => 'Kepala Seksi', 'jabatan' => 'Pemerintahan', 'nama' => null],
                ['kelompok' => 'Kepala Seksi', 'jabatan' => 'Kesejahteraan', 'nama' => null],
                ['kelompok' => 'Kepala Seksi', 'jabatan' => 'Pelayanan', 'nama' => null],
                ['kelompok' => 'Wilayah', 'jabatan' => 'Kepala Dusun', 'nama' => null],
            ],
            // Jam pelayanan menunggu konfirmasi Pemerintah Desa.
            'jam_pelayanan' => [],
            'kontak' => KontenDesa::KONTAK_AWAL,
        ];

        foreach ($awal as $kunci => $nilai) {
            if (Pengaturan::find($kunci) === null) {
                Pengaturan::simpan($kunci, $nilai);
            }
        }

        // Basis data lama menyimpan naskah sejarah kosong dan catatan tanpa tonggak pembentukan desa.
        if (Pengaturan::ambil('sejarah_naskah') === null) {
            Pengaturan::simpan('sejarah_naskah', self::SEJARAH_AWAL);
        }

        $catatan = Pengaturan::ambil('sejarah_timeline', []);

        if (! collect((array) $catatan)->contains(fn (array $c) => str_starts_with($c['date'], '28 September 1983'))) {
            Pengaturan::simpan('sejarah_timeline', [self::TONGGAK_PEMEKARAN, ...$catatan]);
        }
    }
}
