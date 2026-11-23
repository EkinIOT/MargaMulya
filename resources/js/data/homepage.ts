/**
 * Data Beranda Ruang Mulya.
 *
 * Semua konten homepage dikumpulkan di sini supaya nanti mudah diganti
 * dengan data dari CMS (props Inertia dari controller Laravel). Bentuk
 * setiap objek sengaja dibuat mirip baris tabel database: punya `id`,
 * field teks, dan relasi ke gambar lewat kunci `image`.
 *
 * Aturan isi:
 * - Angka dengan `source` sudah diverifikasi dari publikasi yang disebut.
 * - Data yang belum diverifikasi ditandai `isSample: true` dan tampil
 *   dengan label "Data Contoh".
 * - Kontak yang belum dikonfirmasi bernilai `null`, bukan nomor karangan.
 * - Foto stok ditandai `illustrative: true` dan tidak boleh disajikan
 *   sebagai dokumentasi Desa Marga Mulya.
 */

/* ------------------------------------------------------------------ */
/* Tipe                                                                */
/* ------------------------------------------------------------------ */

export type ImageAsset = {
    /** Nama dasar file di /public/images/beranda tanpa akhiran lebar. */
    file: string;
    /** Lebar yang tersedia, misalnya [640, 1280]. */
    widths: number[];
    /** Rasio asli gambar (lebar / tinggi) untuk mencegah layout shift. */
    ratio: number;
    alt: string;
    /** true = foto stok/ilustrasi, bukan dokumentasi desa. */
    illustrative: boolean;
    credit: {
        title: string;
        author: string;
        license: string;
        source: string;
        url: string;
    };
};

export type NavItem = {
    label: string;
    href: string;
    /** id section di Beranda yang membuat tautan ini aktif. */
    section: string;
};

export type Statistic = {
    id: string;
    value: number;
    decimals: number;
    unit: string;
    label: string;
    source: string;
};

export type Potential = {
    id: string;
    number: string;
    title: string;
    description: string;
    tags: string[];
    image: ImageKey;
};

export type TimelineEntry = {
    id: string;
    date: string;
    title: string;
    description: string;
    source: string | null;
    upcoming?: boolean;
};

export type ProductCategory = 'pangan' | 'kerajinan';

export type Product = {
    id: string;
    number: string;
    name: string;
    category: ProductCategory;
    description: string;
    maker: string | null;
    price: number;
    priceUnit: string;
    legal: { type: string; number: string; verified: boolean } | null;
    /** Nomor WhatsApp format internasional tanpa "+", null jika belum ada. */
    whatsapp: string | null;
    image: ImageKey;
    isSample: boolean;
};

export type DataPoint = { label: string; value: number };

export type VillageDataset = {
    id: string;
    tab: string;
    title: string;
    unit: string;
    insight: string;
    points: DataPoint[];
    isSample: boolean;
};

export type NewsItem = {
    id: string;
    slug: string;
    category: string;
    date: string;
    title: string;
    excerpt: string;
    body: string[];
    source: string;
    image: ImageKey;
};

/* ------------------------------------------------------------------ */
/* Gambar dan kredit                                                   */
/* ------------------------------------------------------------------ */

const wikimedia = 'Wikimedia Commons';

export const images = {
    heroMangrove: {
        file: 'hero-mangrove',
        widths: [768, 1280],
        ratio: 16 / 9,
        alt: 'Sungai berkelok diapit hutan mangrove yang rimbun',
        illustrative: true,
        credit: {
            title: 'Sungai dan mangrove',
            author: 'Macipul',
            license: 'CC BY-SA 4.0',
            source: wikimedia,
            url: 'https://commons.wikimedia.org/wiki/File:Sungai_dan_mangrove.jpg',
        },
    },
    potensiMangrove: {
        file: 'potensi-mangrove',
        widths: [640, 1280],
        ratio: 1280 / 853,
        alt: 'Rumpun mangrove muda dengan akar napas di tepi pantai berpasir',
        illustrative: true,
        credit: {
            title: 'Benoa Bali Indonesia Mangrove forest 01',
            author: 'CEphoto, Uwe Aranas',
            license: 'CC BY-SA 3.0',
            source: wikimedia,
            url: 'https://commons.wikimedia.org/wiki/File:Benoa_Bali_Indonesia-Mangrove-forest-01.jpg',
        },
    },
    potensiTempurung: {
        file: 'potensi-tempurung',
        widths: [640, 1280],
        ratio: 4 / 3,
        alt: 'Gelang, mangkuk, dan kerajinan lain dari tempurung kelapa',
        illustrative: true,
        credit: {
            title: 'Alatan daripada tempurung kelapa',
            author: 'Enziee',
            license: 'CC BY 4.0',
            source: wikimedia,
            url: 'https://commons.wikimedia.org/wiki/File:Alatan_daripada_tempurung_kelapa.jpg',
        },
    },
    potensiPerahu: {
        file: 'potensi-perahu',
        widths: [640, 1280],
        ratio: 4 / 3,
        alt: 'Deretan perahu nelayan berwarna-warni tertambat di laut dangkal',
        illustrative: true,
        credit: {
            title: 'Perahu-perahu Nelayan Kradenan',
            author: 'Fido Cahya',
            license: 'CC BY-SA 4.0',
            source: wikimedia,
            url: 'https://commons.wikimedia.org/wiki/File:Perahu-perahu_Nelayan_Kradenan.jpg',
        },
    },
    jejakPenanaman: {
        file: 'jejak-penanaman',
        widths: [640, 1280],
        ratio: 1280 / 853,
        alt: 'Bibit mangrove baru ditanam di lumpur pesisir saat air surut',
        illustrative: true,
        credit: {
            title: 'Penanaman Mangrove oleh LindungiHutan',
            author: 'Tim LindungiHutan',
            license: 'CC BY 4.0',
            source: wikimedia,
            url: 'https://commons.wikimedia.org/wiki/File:Penanaman_Mangrove_oleh_LindungiHutan_untuk_menghijaukan_Indonesia.jpg',
        },
    },
    produkBatok: {
        file: 'produk-batok',
        widths: [640, 1280],
        ratio: 1280 / 849,
        alt: 'Dua tas tangan bulat dari batok kelapa yang dipernis mengilap',
        illustrative: true,
        credit: {
            title: 'Minglanilla Cebu crafts coco shellsD',
            author: 'Penulis tercantum di halaman berkas',
            license: 'CC BY-SA 4.0',
            source: wikimedia,
            url: 'https://commons.wikimedia.org/wiki/File:Minglanilla_Cebu_crafts_coco_shellsD.jpg',
        },
    },
    produkKerupuk: {
        file: 'produk-kerupuk',
        widths: [640, 1280],
        ratio: 1280 / 853,
        alt: 'Seorang warga menata tampah berisi kerupuk ikan yang sedang dijemur',
        illustrative: true,
        credit: {
            title: 'Menjemur Kerupuk Ikan',
            author: 'Herusutimbul',
            license: 'CC BY-SA 4.0',
            source: wikimedia,
            url: 'https://commons.wikimedia.org/wiki/File:Menjemur_Kerupuk_Ikan.jpg',
        },
    },
    produkAnyaman: {
        file: 'produk-anyaman',
        widths: [640, 1280],
        ratio: 1280 / 1707,
        alt: 'Tas anyaman bundar dan topi anyaman tergantung di lapak',
        illustrative: true,
        credit: {
            title: 'Tas Anyaman',
            author: 'Herryz',
            license: 'CC BY-SA 4.0',
            source: wikimedia,
            url: 'https://commons.wikimedia.org/wiki/File:Tas_Anyaman.jpg',
        },
    },
    kabarMangrove: {
        file: 'kabar-mangrove',
        widths: [640, 1280],
        ratio: 4 / 3,
        alt: 'Lorong sungai di bawah kanopi mangrove yang melengkung',
        illustrative: true,
        credit: {
            title: 'Immersive Ecotourism Boat Route, TWA Angke Kapuk',
            author: 'Cklaauwt',
            license: 'CC BY-SA 4.0',
            source: wikimedia,
            url: 'https://commons.wikimedia.org/wiki/File:Immersive_Ecotourism_Boat_Route_-_TWA_Angke_Kapuk.jpg',
        },
    },
    kabarPantai: {
        file: 'kabar-pantai',
        widths: [640, 1280],
        ratio: 1280 / 722,
        alt: 'Perahu nelayan beristirahat di pantai berbatu saat senja',
        illustrative: true,
        credit: {
            title: 'Perahu nelayan beristirahat',
            author: 'Nela Fatimatun',
            license: 'CC BY 4.0',
            source: wikimedia,
            url: 'https://commons.wikimedia.org/wiki/File:Perahu_nelayan_beristirahat.jpg',
        },
    },
    kabarUmkm: {
        file: 'kabar-umkm',
        widths: [640, 1280],
        ratio: 4 / 3,
        alt: 'Detail anyaman bambu bermotif heksagonal',
        illustrative: true,
        credit: {
            title: 'Anyaman',
            author: 'Endyast',
            license: 'CC0',
            source: wikimedia,
            url: 'https://commons.wikimedia.org/wiki/File:Anyaman.jpg',
        },
    },
    kantorDesa: {
        file: 'kantor-desa',
        widths: [768, 1600],
        ratio: 4 / 3,
        alt: 'Kantor Desa Marga Mulya dengan bendera merah putih di halaman depan',
        illustrative: false,
        credit: {
            title: 'Kantor Desa Marga Mulya, Kabupaten Tangerang',
            author: 'Enperfectify World',
            license: 'CC BY-SA 4.0',
            source: wikimedia,
            url: 'https://commons.wikimedia.org/wiki/File:Kantor_Desa_Marga_Mulya,_Kabupaten_Tangerang.jpg',
        },
    },
} satisfies Record<string, ImageAsset>;

export type ImageKey = keyof typeof images;

/* ------------------------------------------------------------------ */
/* Identitas dan navigasi                                              */
/* ------------------------------------------------------------------ */

export const site = {
    name: 'Ruang Mulya',
    village: 'Desa Marga Mulya',
    district: 'Kecamatan Mauk',
    regency: 'Kabupaten Tangerang',
    province: 'Banten',
    officialWebsite: 'https://margamulya-mauk.desa.id',
    officialWebsiteLabel: 'margamulya-mauk.desa.id',
    address:
        'Jl. Raya Tanjung Kait, Desa Marga Mulya, Kec. Mauk, Kabupaten Tangerang, Banten',
    /** Belum dikonfirmasi Pemerintah Desa. */
    whatsapp: null as string | null,
    email: null as string | null,
    socials: [
        { id: 'instagram', label: 'Instagram', href: null as string | null },
        { id: 'facebook', label: 'Facebook', href: null as string | null },
        { id: 'youtube', label: 'YouTube', href: null as string | null },
    ],
};

/**
 * Selama halaman lain belum dibuat, setiap menu diarahkan ke section
 * terkait di Beranda. Ganti `href` ke rute halaman setelah tersedia.
 */
export const navItems: NavItem[] = [
    { label: 'Beranda', href: '#beranda', section: 'beranda' },
    { label: 'Profil Desa', href: '#profil', section: 'profil' },
    { label: 'Informasi Desa', href: '#data', section: 'data' },
    { label: 'Potensi', href: '#potensi', section: 'potensi' },
    { label: 'Jejak Hijau', href: '#jejak-hijau', section: 'jejak-hijau' },
    { label: 'Kegiatan', href: '#kegiatan', section: 'kegiatan' },
    { label: 'Galeri', href: '#galeri', section: 'galeri' },
    { label: 'Kontak', href: '#kontak', section: 'kontak' },
];

/* ------------------------------------------------------------------ */
/* Hero dan statistik                                                  */
/* ------------------------------------------------------------------ */

export const hero = {
    eyebrow: 'Platform Desa Marga Mulya · Kec. Mauk, Kabupaten Tangerang',
    titleLines: ['Potensi Lokal.', 'Lingkungan Lestari.'],
    description:
        'Mengenal kehidupan, potensi, dan perjalanan masyarakat Desa Marga Mulya dalam menjaga lingkungan dan mengembangkan desa.',
    primaryCta: { label: 'Jelajahi Desa', href: '#profil' },
    secondaryCta: { label: 'Jejak Hijau', href: '#jejak-hijau' },
    image: 'heroMangrove' as ImageKey,
    location: 'Pesisir utara Kabupaten Tangerang, menghadap Laut Jawa.',
};

export const statisticsIntro = {
    eyebrow: 'Profil singkat',
    title: 'Desa pesisir yang tumbuh bersama lautnya.',
    description:
        'Tiga angka untuk mengenal Marga Mulya. Setiap angka menyebutkan sumbernya, dan akan diperbarui saat Pemerintah Desa merilis data terbaru.',
};

export const statistics: Statistic[] = [
    {
        id: 'penduduk',
        value: 8449,
        decimals: 0,
        unit: 'jiwa',
        label: 'Jumlah penduduk',
        source: 'BPS Kabupaten Tangerang, proyeksi pertengahan 2024',
    },
    {
        id: 'luas',
        value: 6.14,
        decimals: 2,
        unit: 'km²',
        label: 'Luas wilayah',
        source: 'BPS Kabupaten Tangerang',
    },
    {
        id: 'bibit',
        value: 1000,
        decimals: 0,
        unit: 'bibit',
        label: 'Mangrove ditanam pada program April 2025',
        source: 'Publikasi kegiatan TFI, 24 April 2025',
    },
];

/* ------------------------------------------------------------------ */
/* Potensi desa                                                        */
/* ------------------------------------------------------------------ */

export const potentialIntro = {
    eyebrow: 'Potensi desa',
    title: 'Pesisir yang dijaga, kehidupan yang menghidupi.',
    description:
        'Laut, mangrove, dan kebun kelapa membentuk keseharian warga. Ketiganya menjadi sumber penghidupan sekaligus hal yang dijaga bersama.',
};

export const potentials: Potential[] = [
    {
        id: 'mangrove',
        number: '01',
        title: 'Pesisir dan mangrove',
        description:
            'Sabuk mangrove menjadi benteng alami terhadap abrasi dan tempat ikan serta kepiting berkembang biak. Warga bersama komunitas terus menambah bibit di sepanjang pantai.',
        tags: ['Penahan abrasi', 'Ekowisata'],
        image: 'potensiMangrove',
    },
    {
        id: 'kelapa',
        number: '02',
        title: 'Olahan kelapa',
        description:
            'Dari buah sampai tempurung, kelapa bisa diolah menjadi pangan dan kerajinan bernilai jual. Potensi ini membuka peluang usaha bagi pelaku UMKM desa.',
        tags: ['Kerajinan', 'Olahan pangan'],
        image: 'potensiTempurung',
    },
    {
        id: 'perikanan',
        number: '03',
        title: 'Perikanan',
        description:
            'Laut Jawa menjadi sumber penghidupan nelayan desa. Hasil laut juga membuka peluang olahan pangan, seperti kerupuk ikan yang dibuat dan dijual langsung oleh warga.',
        tags: ['Nelayan', 'Hasil laut'],
        image: 'potensiPerahu',
    },
];

/* ------------------------------------------------------------------ */
/* Jejak Hijau                                                         */
/* ------------------------------------------------------------------ */

export const jejakHijau = {
    eyebrow: 'Jejak Hijau',
    titleLines: ['Setiap bibit bertumbuh.', 'Setiap aksi berarti.'],
    description:
        'Catatan perjalanan masyarakat dalam menjaga pesisir, mengelola lingkungan, dan membangun masa depan desa yang lebih lestari.',
    mangrove: {
        total: 2000,
        caption: 'bibit mangrove ditanam dalam dua aksi yang terdokumentasi',
        dotValue: 100,
        batches: [
            { id: 'apr-2025', label: 'April 2025', value: 1000 },
            { id: 'agu-2026', label: 'Agustus 2026', value: 1000 },
        ],
        facts: [
            {
                id: 'relawan',
                value: '100',
                label: 'relawan ikut menanam, April 2025',
            },
            { id: 'aksi', value: '2', label: 'aksi tanam bersama komunitas' },
        ],
        source: 'Sumber: publikasi kegiatan TFI dan TFISC, 2025 dan 2026.',
    },
    documentation: {
        image: 'jejakPenanaman' as ImageKey,
        caption:
            'Foto ilustrasi penanaman mangrove, bukan dokumentasi Desa Marga Mulya. Foto kegiatan desa akan ditambahkan.',
    },
    timeline: [
        {
            id: 'tanam-2025',
            date: '24 April 2025',
            title: 'Penanaman 1.000 bibit',
            description: 'Seratus relawan menanam mangrove di pesisir desa.',
            source: 'TFI',
        },
        {
            id: 'bank-sampah',
            date: '2025',
            title: 'Bank Sampah berjalan',
            description: 'Warga memilah sampah dan menyetorkannya di titik RT.',
            source: 'Universitas Mercu Buana',
        },
        {
            id: 'greener-day',
            date: '15 Agustus 2026',
            title: 'Greener Day',
            description:
                '1.000 bibit ditanam dan Pantai Madhato dibersihkan bersama.',
            source: 'TFI, TFISC, Telkomsigma',
        },
        {
            id: 'berikutnya',
            date: 'Jadwal menyusul',
            title: 'Aksi berikutnya',
            description: 'Diumumkan melalui kanal resmi Pemerintah Desa.',
            source: null,
            upcoming: true,
        },
    ] satisfies TimelineEntry[],
    bankSampah: {
        title: 'Bank Sampah: dipilah di rumah, bernilai di titik setor.',
        description:
            'Program Bank Sampah mengajak warga memilah sampah sejak dari rumah. Sampah yang masih bernilai disetor dan ditimbang, sisanya tidak lagi menumpuk ke TPA.',
        facts: [
            {
                id: 'memilah',
                value: '70%',
                label: 'warga peserta memilah sampah',
            },
            { id: 'tpa', value: '−20%', label: 'sampah yang dibuang ke TPA' },
            { id: 'titik', value: '3', label: 'titik setor tingkat RT' },
        ],
        source: 'Sumber: laporan program pengabdian Universitas Mercu Buana.',
        /** Harga contoh per kg, belum harga resmi Bank Sampah desa. */
        samplePrices: [
            { id: 'plastik', label: 'Plastik', pricePerKg: 2000 },
            { id: 'kertas', label: 'Kertas dan kardus', pricePerKg: 1500 },
            { id: 'logam', label: 'Logam', pricePerKg: 4000 },
        ],
    },
    primaryCta: { label: 'Ikut aksi berikutnya', href: '#kontak' },
    secondaryCta: { label: 'Baca kabar kegiatan', href: '#kegiatan' },
};

/* ------------------------------------------------------------------ */
/* Etalase UMKM                                                        */
/* ------------------------------------------------------------------ */

export const msmeIntro = {
    eyebrow: 'Etalase UMKM',
    title: 'Dibuat warga, dipasarkan langsung.',
    description:
        'Produk dari pelaku usaha Desa Marga Mulya. Hubungi pembuatnya langsung lewat WhatsApp, tanpa perantara dan tanpa potongan.',
    note: 'Situs ini tidak memproses pesanan atau pembayaran. Transaksi dilakukan langsung antara pembeli dan pembuat.',
    sampleNote:
        'Nama pembuat, harga, dan nomor WhatsApp masih contoh. Data asli akan diisi oleh pelaku UMKM.',
};

export const productCategories: {
    id: 'semua' | ProductCategory;
    label: string;
}[] = [
    { id: 'semua', label: 'Semua' },
    { id: 'pangan', label: 'Olahan pangan' },
    { id: 'kerajinan', label: 'Kerajinan' },
];

export const products: Product[] = [
    {
        id: 'kerupuk-ikan',
        number: '01',
        name: 'Kerupuk Ikan Pesisir',
        category: 'pangan',
        description:
            'Kerupuk dari ikan hasil tangkapan nelayan, dijemur di bawah matahari pesisir.',
        maker: null,
        price: 15000,
        priceUnit: 'per bungkus',
        legal: null,
        whatsapp: null,
        image: 'produkKerupuk',
        isSample: true,
    },
    {
        id: 'batok-kelapa',
        number: '02',
        name: 'Kerajinan Batok Kelapa',
        category: 'kerajinan',
        description:
            'Tas dan wadah dari tempurung kelapa yang dihaluskan dan dipernis tangan.',
        maker: null,
        price: 85000,
        priceUnit: 'per buah',
        legal: null,
        whatsapp: null,
        image: 'produkBatok',
        isSample: true,
    },
    {
        id: 'tas-anyaman',
        number: '03',
        name: 'Tas Anyaman',
        category: 'kerajinan',
        description:
            'Tas anyaman bundar untuk sehari-hari, dianyam satu per satu oleh perajin.',
        maker: null,
        price: 65000,
        priceUnit: 'per buah',
        legal: null,
        whatsapp: null,
        image: 'produkAnyaman',
        isSample: true,
    },
];

/** Nomor contoh untuk tautan WhatsApp selama nomor asli belum tersedia. */
export const PLACEHOLDER_WHATSAPP = '62XXXXXXXXXX';

/* ------------------------------------------------------------------ */
/* Data desa (pratinjau grafik)                                        */
/* ------------------------------------------------------------------ */

export const villageDataIntro = {
    eyebrow: 'Informasi desa',
    title: 'Data desa yang mudah dibaca.',
    description:
        'Pilih topik, lalu arahkan kursor atau ketuk batang grafik untuk melihat angkanya. Kalimat di bawah grafik merangkum hal terpenting.',
    source: 'Sumber: Pemerintah Desa Marga Mulya. Menunggu data resmi.',
};

export const villageDatasets: VillageDataset[] = [
    {
        id: 'umur',
        tab: 'Kelompok umur',
        title: 'Penduduk menurut kelompok umur',
        unit: 'jiwa',
        insight:
            'Pada data contoh ini, lebih dari separuh warga berusia di bawah 30 tahun.',
        points: [
            { label: '0–14', value: 2230 },
            { label: '15–29', value: 2150 },
            { label: '30–44', value: 1900 },
            { label: '45–59', value: 1390 },
            { label: '60+', value: 779 },
        ],
        isSample: true,
    },
    {
        id: 'pekerjaan',
        tab: 'Pekerjaan',
        title: 'Warga bekerja menurut jenis pekerjaan',
        unit: 'orang',
        insight:
            'Pada data contoh ini, nelayan adalah kelompok terbesar, sekitar sepertiga dari warga yang bekerja.',
        points: [
            { label: 'Nelayan', value: 1180 },
            { label: 'Petani dan petambak', value: 940 },
            { label: 'Wiraswasta', value: 610 },
            { label: 'Pekerja lepas', value: 520 },
            { label: 'Lainnya', value: 390 },
        ],
        isSample: true,
    },
    {
        id: 'pendidikan',
        tab: 'Pendidikan',
        title: 'Warga dewasa menurut pendidikan terakhir',
        unit: 'orang',
        insight:
            'Pada data contoh ini, lulusan SD adalah kelompok terbesar, sekitar 36% dari warga dewasa.',
        points: [
            { label: 'Tidak/belum sekolah', value: 690 },
            { label: 'SD', value: 2310 },
            { label: 'SMP', value: 1640 },
            { label: 'SMA/SMK', value: 1520 },
            { label: 'Diploma/S1', value: 310 },
        ],
        isSample: true,
    },
];

/* ------------------------------------------------------------------ */
/* Kabar kegiatan                                                      */
/* ------------------------------------------------------------------ */

export const newsIntro = {
    eyebrow: 'Kegiatan',
    title: 'Kabar dari desa.',
    description:
        'Kegiatan warga yang tercatat dalam publikasi resmi penyelenggara. Foto pada bagian ini adalah ilustrasi.',
};

export const news: NewsItem[] = [
    {
        id: 'greener-day-2026',
        slug: 'greener-day-pantai-madhato',
        category: 'Lingkungan',
        date: '15 Agustus 2026',
        title: 'Seribu bibit mangrove kembali ditanam di Pantai Madhato',
        excerpt:
            'Aksi Greener Day menggabungkan penanaman 1.000 bibit mangrove dengan bersih-bersih pantai bersama relawan.',
        body: [
            'Kegiatan Greener Day berlangsung di Pantai Madhato, Desa Marga Mulya. Relawan menanam 1.000 bibit mangrove, lalu membersihkan sampah di sepanjang pantai.',
            'Kegiatan ini melanjutkan penanaman 1.000 bibit pada April 2025, sehingga jumlah bibit yang ditanam dalam dua aksi tersebut menjadi 2.000.',
        ],
        source: 'TFI, TFI Student Community, dan Telkomsigma',
        image: 'kabarMangrove',
    },
    {
        id: 'katalog-mak-pin',
        slug: 'katalog-umkm-mak-pin',
        category: 'UMKM',
        date: '6 September 2025',
        title: 'Katalog produk UMKM Mak-Pin diluncurkan',
        excerpt:
            'Katalog digital disusun untuk membantu pelaku usaha desa memperkenalkan produknya ke pembeli yang lebih luas.',
        body: [
            'Katalog produk Mak-Pin diluncurkan sebagai bagian dari pendampingan pemasaran digital bagi pelaku usaha di Desa Marga Mulya.',
            'Pendampingan ini menyasar anggota PKK dan pemuda desa yang ingin memasarkan produk secara daring.',
        ],
        source: 'Program pengabdian Universitas Mercu Buana',
        image: 'kabarUmkm',
    },
    {
        id: 'pantai-pasir-putih',
        slug: 'revitalisasi-pantai-pasir-putih',
        category: 'Wisata',
        date: '29–30 Agustus 2025',
        title: 'Bale dan 14 warung Pantai Pasir Putih dicat ulang',
        excerpt:
            'Warga dan mahasiswa bergotong royong merapikan kawasan wisata pantai.',
        body: [
            'Selama dua hari, bale dan 14 warung di kawasan Pantai Pasir Putih dicat ulang bersama warga.',
            'Kegiatan ini bagian dari program pengabdian yang juga mendampingi 12 pelaku UMKM desa.',
        ],
        source: 'Program SENANDUNG, Universitas Pembangunan Jaya',
        image: 'kabarPantai',
    },
    {
        id: 'tanam-april-2025',
        slug: 'penanaman-mangrove-april-2025',
        category: 'Lingkungan',
        date: '24 April 2025',
        title: '1.000 bibit mangrove ditanam bersama 100 relawan',
        excerpt:
            'Penanaman di pesisir desa menjadi salah satu langkah warga menghadapi abrasi.',
        body: [
            'Seratus relawan menanam 1.000 bibit mangrove di pesisir Desa Marga Mulya.',
            'Mangrove ditanam untuk membantu menahan abrasi yang selama ini menggerus daratan di pesisir utara Kabupaten Tangerang.',
        ],
        source: 'TFI',
        image: 'potensiMangrove',
    },
];

/* ------------------------------------------------------------------ */
/* Penutup                                                             */
/* ------------------------------------------------------------------ */

export const closing = {
    eyebrow: 'Galeri',
    title: 'Lihat desa lebih dekat.',
    description:
        'Galeri dokumentasi desa sedang disusun bersama warga. Punya foto kegiatan, cerita, atau usulan? Kirimkan ke Pemerintah Desa agar ikut tercatat di sini.',
    primaryCta: { label: 'Kirim foto atau aspirasi', href: '#kontak' },
    secondaryCta: {
        label: 'Kunjungi situs resmi desa',
        href: 'https://margamulya-mauk.desa.id',
    },
    images: ['kantorDesa', 'kabarPantai', 'kabarUmkm'] as ImageKey[],
};
