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

export type NavLink = {
    label: string;
    href: string;
    /** Keterangan singkat di menu tarik-turun. */
    description?: string;
};

export type NavItem = NavLink & {
    /** Submenu. `href` induk tetap dipakai di footer dan breadcrumb. */
    children?: NavLink[];
};

export type Announcement = {
    id: string;
    date: string;
    title: string;
    body: string;
    /** Disematkan di atas daftar. */
    important: boolean;
    isSample: boolean;
};

export type AgendaItem = {
    id: string;
    /** Format ISO, contoh 2026-12-06. */
    date: string;
    time: string;
    title: string;
    place: string;
    category: string;
    isSample: boolean;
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
    title: string;
    description: string;
    /** Penjelasan umum untuk halaman Potensi, tanpa klaim angka yang belum terverifikasi. */
    detail: string;
    link: { label: string; href: string } | null;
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
    /** Label batang yang dibahas pada kalimat `insight`. */
    highlight: string[];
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

/** Rute halaman publik. Batas lomba: maksimal 10 halaman publik. */
export const pages = {
    beranda: '/',
    profil: '/profil-desa',
    informasi: '/informasi-desa',
    potensi: '/potensi',
    jejak: '/jejak-hijau',
    galeri: '/galeri',
    kontak: '/kontak',
} as const;

/** Tab di halaman Informasi Desa. Nilainya dipakai di query `?tab=`. */
export const informasiTabs = [
    {
        id: 'berita',
        label: 'Berita',
        description: 'Kabar kegiatan di desa',
    },
    {
        id: 'pengumuman',
        label: 'Pengumuman',
        description: 'Informasi resmi untuk warga',
    },
    {
        id: 'agenda',
        label: 'Agenda',
        description: 'Jadwal kegiatan mendatang',
    },
    {
        id: 'data',
        label: 'Data Desa',
        description: 'Penduduk, pekerjaan, pendidikan',
    },
] as const;

export type InformasiTab = (typeof informasiTabs)[number]['id'];

export const informasiHref = (tab: InformasiTab) =>
    tab === 'berita' ? pages.informasi : `${pages.informasi}?tab=${tab}`;

export const navItems: NavItem[] = [
    { label: 'Beranda', href: pages.beranda },
    { label: 'Profil Desa', href: pages.profil },
    {
        label: 'Informasi Desa',
        href: pages.informasi,
        children: informasiTabs.map((tab) => ({
            label: tab.label,
            href: informasiHref(tab.id),
            description: tab.description,
        })),
    },
    {
        label: 'Potensi',
        href: pages.potensi,
        children: [
            {
                label: 'Potensi & UMKM',
                href: pages.potensi,
                description: 'Laut, mangrove, kelapa, produk warga',
            },
            {
                label: 'Jejak Hijau',
                href: pages.jejak,
                description: 'Mangrove dan Bank Sampah',
            },
        ],
    },
    { label: 'Galeri', href: pages.galeri },
    { label: 'Kontak', href: pages.kontak },
];

/* ------------------------------------------------------------------ */
/* Hero dan statistik                                                  */
/* ------------------------------------------------------------------ */

export const hero = {
    eyebrow: 'Kecamatan Mauk · Kabupaten Tangerang',
    title: 'Selamat datang di Desa Marga Mulya',
    description:
        'Desa pesisir di Kecamatan Mauk, Kabupaten Tangerang. Cari pengumuman, jadwal kegiatan, dan sampaikan aspirasi Anda di sini.',
    image: 'kantorDesa' as ImageKey,
    quickLinks: [
        {
            id: 'pengumuman',
            label: 'Pengumuman',
            description: 'Informasi resmi untuk warga',
            href: '/informasi-desa?tab=pengumuman',
        },
        {
            id: 'agenda',
            label: 'Agenda desa',
            description: 'Jadwal kegiatan terdekat',
            href: '/informasi-desa?tab=agenda',
        },
        {
            id: 'aspirasi',
            label: 'Kirim aspirasi',
            description: 'Usulan, pertanyaan, laporan',
            href: '/kontak',
        },
    ],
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
        value: 2000,
        decimals: 0,
        unit: 'bibit',
        label: 'Mangrove ditanam',
        source: 'Publikasi kegiatan TFI dan TFISC, 2025 dan 2026',
    },
];

/* ------------------------------------------------------------------ */
/* Potensi desa                                                        */
/* ------------------------------------------------------------------ */

export const potentialIntro = {
    eyebrow: 'Potensi desa',
    title: 'Pesisir yang dijaga, kehidupan yang menghidupi.',
    description: 'Laut, mangrove, dan kebun kelapa membentuk keseharian warga.',
    link: { label: 'Kenali potensi desa', href: pages.potensi },
};

export const potentials: Potential[] = [
    {
        id: 'mangrove',
        title: 'Hutan mangrove',
        description: 'Penahan abrasi dan rumah bagi biota pesisir.',
        detail: 'Akar mangrove menahan lumpur dan meredam ombak, sehingga membantu mengurangi abrasi. Hutan mangrove juga menjadi tempat berlindung dan berkembang biak bagi ikan, kepiting, dan burung pantai. Warga dan relawan sudah menanam 2.000 bibit dalam dua aksi, pada 2025 dan 2026.',
        link: { label: 'Lihat Jejak Hijau', href: pages.jejak },
        image: 'potensiMangrove',
    },
    {
        id: 'kelapa',
        title: 'Olahan kelapa',
        description: 'Batok dan hasil kelapa diolah menjadi kerajinan.',
        detail: 'Batok kelapa yang sering terbuang dapat diolah menjadi tas, mangkuk, dan wadah. Olahan seperti ini memberi nilai tambah dari bahan yang mudah ditemukan di pesisir. Contoh tampilan produk ada di Etalase UMKM di bawah.',
        link: { label: 'Lihat Etalase UMKM', href: '#umkm' },
        image: 'potensiTempurung',
    },
    {
        id: 'perikanan',
        title: 'Perikanan',
        description: 'Perahu nelayan kecil menopang kehidupan pesisir.',
        detail: 'Perahu nelayan kecil menjadi sumber penghidupan banyak keluarga pesisir. Hasil tangkapan juga menjadi bahan dasar olahan pangan seperti kerupuk ikan. Data jumlah nelayan akan ditampilkan setelah Pemerintah Desa menyerahkan data resmi.',
        link: { label: 'Lihat Informasi Desa', href: pages.informasi },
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
        caption: 'bibit mangrove ditanam',
        dotValue: 100,
        batches: [
            { id: 'apr-2025', label: '2025', value: 1000 },
            { id: 'agu-2026', label: '2026', value: 1000 },
        ],
        source: 'Sumber: TFI, TFISC, Telkomsigma',
    },
    documentation: {
        image: 'jejakPenanaman' as ImageKey,
    },
    timeline: [
        {
            id: 'tanam-2025',
            date: '24 April 2025',
            title: 'Penanaman 1.000 bibit mangrove',
            description: 'Dilakukan bersama 100 relawan.',
            source: 'TFI',
        },
        {
            id: 'greener-day',
            date: '15 Agustus 2026',
            title: 'Greener Day di Pantai Madhato',
            description: '1.000 bibit mangrove dan bersih-bersih pantai.',
            source: 'TFI, TFISC, Telkomsigma',
        },
        {
            id: 'berikutnya',
            date: 'Jadwal menyusul',
            title: 'Aksi berikutnya',
            description: 'Belum ada jadwal yang diumumkan.',
            source: null,
            upcoming: true,
        },
    ] satisfies TimelineEntry[],
    bankSampah: {
        title: 'Bank Sampah',
        facts: [
            {
                id: 'memilah',
                value: '70%',
                label: 'warga peserta memilah sampah',
            },
            {
                id: 'tpa',
                value: '20%',
                label: 'penurunan sampah yang dibuang ke TPA',
            },
            {
                id: 'titik',
                value: '3',
                label: 'titik pengumpulan sampah di tingkat RT',
            },
        ],
        source: 'Sumber: program Bank Sampah, Universitas Mercu Buana',
        calculatorLabel: 'Hitung nilai setoran sampah',
        /** Harga contoh per kg, belum harga resmi Bank Sampah desa. */
        samplePrices: [
            { id: 'plastik', label: 'Plastik', pricePerKg: 2000 },
            { id: 'kertas', label: 'Kertas dan kardus', pricePerKg: 1500 },
            { id: 'logam', label: 'Logam', pricePerKg: 4000 },
        ],
    },
};

/* ------------------------------------------------------------------ */
/* Etalase UMKM                                                        */
/* ------------------------------------------------------------------ */

export const msmeIntro = {
    eyebrow: 'Etalase UMKM',
    title: 'Dibuat warga, dipasarkan langsung.',
    description:
        'Hubungi pembuatnya langsung lewat WhatsApp, tanpa perantara dan tanpa potongan.',
    sampleNote:
        'Contoh tampilan etalase. Produk, harga, dan kontak asli akan diisi pelaku UMKM desa lewat CMS.',
};

export const products: Product[] = [
    {
        id: 'kerupuk-ikan',
        name: 'Kerupuk Ikan Pesisir',
        category: 'pangan',
        description: 'Kerupuk ikan gurih, siap goreng.',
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
        name: 'Kerajinan Batok Kelapa',
        category: 'kerajinan',
        description: 'Tas dan wadah dari batok kelapa.',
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
        name: 'Tas Anyaman',
        category: 'kerajinan',
        description: 'Tas anyaman tangan, ringan dan kuat.',
        maker: null,
        price: 65000,
        priceUnit: 'per buah',
        legal: null,
        whatsapp: null,
        image: 'produkAnyaman',
        isSample: true,
    },
];

/* ------------------------------------------------------------------ */
/* Data desa (pratinjau grafik)                                        */
/* ------------------------------------------------------------------ */

export const villageDataIntro = {
    eyebrow: 'Informasi desa',
    title: 'Data desa yang mudah dibaca.',
    description:
        'Pilih topik, lalu arahkan kursor atau ketuk batang untuk melihat angkanya.',
    source: 'Sumber: Pemerintah Desa Marga Mulya. Menunggu data resmi.',
    link: { label: 'Lihat semua data', href: pages.informasi },
};

export const villageDatasets: VillageDataset[] = [
    {
        id: 'umur',
        tab: 'Kelompok umur',
        title: 'Penduduk menurut kelompok umur',
        unit: 'jiwa',
        insight:
            'Pada data contoh ini, lebih dari separuh warga berusia di bawah 30 tahun.',
        highlight: ['0–14', '15–29'],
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
        highlight: ['Nelayan'],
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
        highlight: ['SD'],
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
    eyebrow: 'Berita',
    title: 'Kabar terbaru dari desa.',
    link: { label: 'Lihat semua berita', href: pages.informasi },
};

export const news: NewsItem[] = [
    {
        id: 'greener-day-2026',
        slug: 'greener-day-pantai-madhato',
        category: 'Lingkungan',
        date: '15 Agustus 2026',
        title: 'Greener Day di Pantai Madhato',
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
];

/* ------------------------------------------------------------------ */
/* Pengumuman dan agenda (Data Contoh sampai diisi lewat CMS)          */
/* ------------------------------------------------------------------ */

export const informasiIntro = {
    eyebrow: 'Informasi Desa',
    title: 'Berita, pengumuman, dan data desa.',
    description:
        'Semua informasi untuk warga dalam satu halaman. Pilih bagian yang ingin dibaca.',
    sampleNote:
        'Pengumuman dan agenda di bawah ini adalah Data Contoh untuk memperlihatkan cara kerja CMS. Isi resmi diterbitkan Pemerintah Desa.',
};

export const announcements: Announcement[] = [
    {
        id: 'waspada-rob',
        date: '24 November 2026',
        title: 'Imbauan waspada rob saat pasang tinggi',
        body: 'Warga di sekitar pesisir diimbau memantau peringatan dari BMKG, mengamankan barang berharga di tempat yang lebih tinggi, dan melapor ke perangkat desa bila air mulai masuk ke permukiman.',
        important: true,
        isSample: true,
    },
    {
        id: 'nasabah-bank-sampah',
        date: '20 November 2026',
        title: 'Pendaftaran nasabah Bank Sampah dibuka per RT',
        body: 'Warga yang ingin menabung sampah dapat mendaftar ke petugas Bank Sampah di titik kumpul RT masing-masing. Setiap nasabah mendapat kode untuk mengecek saldo.',
        important: false,
        isSample: true,
    },
    {
        id: 'pelayanan-kantor',
        date: '17 November 2026',
        title: 'Jam pelayanan administrasi kantor desa',
        body: 'Pelayanan administrasi kependudukan dilayani di kantor desa pada hari kerja. Bawa dokumen asli dan fotokopi sesuai keperluan.',
        important: false,
        isSample: true,
    },
];

export const agenda: AgendaItem[] = [
    {
        id: 'setor-sampah-des',
        date: '2026-12-05',
        time: '08.00 – 11.00 WIB',
        title: 'Setor sampah Bank Sampah',
        place: 'Titik kumpul RT',
        category: 'Lingkungan',
        isSample: true,
    },
    {
        id: 'bersih-pantai',
        date: '2026-12-13',
        time: '07.00 – 10.00 WIB',
        title: 'Kerja bakti bersih pantai',
        place: 'Pesisir Desa Marga Mulya',
        category: 'Lingkungan',
        isSample: true,
    },
    {
        id: 'pelatihan-umkm',
        date: '2026-12-19',
        time: '13.00 – 15.00 WIB',
        title: 'Pelatihan foto produk untuk pelaku UMKM',
        place: 'Kantor Desa Marga Mulya',
        category: 'UMKM',
        isSample: true,
    },
];

/* ------------------------------------------------------------------ */
/* Penutup                                                             */
/* ------------------------------------------------------------------ */

export const closing = {
    title: 'Ada yang ingin disampaikan ke desa?',
    description:
        'Kirim usulan, pertanyaan, atau laporan lewat formulir aspirasi. Untuk urusan administrasi, datang langsung ke kantor desa.',
    primaryCta: { label: 'Kirim aspirasi', href: pages.kontak },
    secondaryCta: {
        label: 'Situs resmi desa',
        href: 'https://margamulya-mauk.desa.id',
    },
};

/* ------------------------------------------------------------------ */
/* Profil desa                                                         */
/* ------------------------------------------------------------------ */

export const profile = {
    eyebrow: 'Profil Desa',
    title: 'Mengenal Desa Marga Mulya',
    description:
        'Desa pesisir di Kecamatan Mauk, Kabupaten Tangerang, Banten. Halaman ini memuat angka resmi yang sudah terverifikasi dan susunan pemerintahan desa.',
    image: 'kantorDesa' as ImageKey,
    /** Kepadatan dihitung dari dua angka BPS di atas: 8.449 jiwa / 6,14 km². */
    density: Math.round(8449 / 6.14),
    structure: {
        title: 'Susunan pemerintahan desa',
        note: 'Susunan jabatan umum pemerintah desa. Nama pejabat dan susunan resmi menunggu data dari Pemerintah Desa.',
        groups: [
            {
                id: 'pimpinan',
                title: 'Pimpinan',
                roles: ['Kepala Desa', 'Sekretaris Desa'],
            },
            {
                id: 'kaur',
                title: 'Kepala Urusan',
                roles: ['Tata Usaha dan Umum', 'Keuangan', 'Perencanaan'],
            },
            {
                id: 'kasi',
                title: 'Kepala Seksi',
                roles: ['Pemerintahan', 'Kesejahteraan', 'Pelayanan'],
            },
            {
                id: 'dusun',
                title: 'Wilayah',
                roles: ['Kepala Dusun'],
            },
        ],
    },
};

/* ------------------------------------------------------------------ */
/* Galeri                                                              */
/* ------------------------------------------------------------------ */

export type GalleryCategory = 'Lingkungan' | 'Pesisir' | 'UMKM' | 'Kantor Desa';

export type GalleryItem = {
    id: string;
    image: ImageKey;
    category: GalleryCategory;
    caption: string;
};

export const galleryIntro = {
    eyebrow: 'Galeri',
    title: 'Foto dari dan tentang pesisir.',
    description:
        'Pilih kategori, lalu ketuk foto untuk memperbesar. Pemerintah Desa dapat menambah dokumentasi asli lewat CMS.',
    note: 'Hanya foto Kantor Desa yang merupakan foto Desa Marga Mulya. Foto lain adalah foto ilustrasi dari Wikimedia Commons dan bukan dokumentasi kegiatan desa.',
};

export const galleryCategories: GalleryCategory[] = [
    'Lingkungan',
    'Pesisir',
    'UMKM',
    'Kantor Desa',
];

export const gallery: GalleryItem[] = [
    {
        id: 'kantor-desa',
        image: 'kantorDesa',
        category: 'Kantor Desa',
        caption: 'Kantor Desa Marga Mulya',
    },
    {
        id: 'sungai-mangrove',
        image: 'heroMangrove',
        category: 'Lingkungan',
        caption: 'Sungai berkelok di antara hutan mangrove',
    },
    {
        id: 'akar-mangrove',
        image: 'potensiMangrove',
        category: 'Lingkungan',
        caption: 'Rumpun mangrove muda di tepi pantai',
    },
    {
        id: 'penanaman',
        image: 'jejakPenanaman',
        category: 'Lingkungan',
        caption: 'Penanaman bibit mangrove saat air surut',
    },
    {
        id: 'lorong-mangrove',
        image: 'kabarMangrove',
        category: 'Lingkungan',
        caption: 'Lorong sungai di bawah kanopi mangrove',
    },
    {
        id: 'perahu-warna',
        image: 'potensiPerahu',
        category: 'Pesisir',
        caption: 'Perahu nelayan tertambat di laut dangkal',
    },
    {
        id: 'perahu-senja',
        image: 'kabarPantai',
        category: 'Pesisir',
        caption: 'Perahu nelayan beristirahat di pantai saat senja',
    },
    {
        id: 'tempurung',
        image: 'potensiTempurung',
        category: 'UMKM',
        caption: 'Kerajinan dari tempurung kelapa',
    },
    {
        id: 'tas-batok',
        image: 'produkBatok',
        category: 'UMKM',
        caption: 'Tas tangan dari batok kelapa',
    },
    {
        id: 'kerupuk',
        image: 'produkKerupuk',
        category: 'UMKM',
        caption: 'Kerupuk ikan dijemur di tampah',
    },
    {
        id: 'anyaman-tas',
        image: 'produkAnyaman',
        category: 'UMKM',
        caption: 'Tas dan topi anyaman',
    },
    {
        id: 'anyaman-bambu',
        image: 'kabarUmkm',
        category: 'UMKM',
        caption: 'Detail anyaman bambu',
    },
];

/* ------------------------------------------------------------------ */
/* Kontak dan aspirasi                                                 */
/* ------------------------------------------------------------------ */

export const contactIntro = {
    eyebrow: 'Kontak',
    title: 'Hubungi desa, sampaikan usulan.',
    description:
        'Gunakan formulir aspirasi untuk usulan, laporan lingkungan, atau pertanyaan. Kontak resmi akan tampil setelah dikonfirmasi Pemerintah Desa.',
};

export const aspirationCategories = [
    'Usulan untuk desa',
    'Laporan lingkungan',
    'Pertanyaan',
    'Lainnya',
] as const;
