import { informasiHref, pages } from '@/data/homepage';
import type { AgendaItem, Announcement, NewsItem } from '@/data/homepage';

export type SearchEntry = {
    title: string;
    type: string;
    href: string;
    /** Kata lain yang mungkin diketik warga. */
    keywords?: string;
};

/** Indeks pencarian sederhana dari konten yang sudah ada di situs. */
export const searchIndex: SearchEntry[] = [
    {
        title: 'Profil Desa',
        type: 'Halaman',
        href: pages.profil,
        keywords: 'sejarah wilayah luas penduduk perangkat struktur kantor',
    },
    {
        title: 'Pengumuman',
        type: 'Halaman',
        href: informasiHref('pengumuman'),
        keywords: 'info resmi imbauan',
    },
    {
        title: 'Agenda desa',
        type: 'Halaman',
        href: informasiHref('agenda'),
        keywords: 'jadwal kegiatan acara kalender',
    },
    {
        title: 'Data desa',
        type: 'Halaman',
        href: informasiHref('data'),
        keywords: 'statistik penduduk umur pekerjaan pendidikan grafik',
    },
    {
        title: 'UMKM Desa: katalog produk warga',
        type: 'Halaman',
        href: pages.umkm,
        keywords:
            'umkm produk jualan beli pesan whatsapp harga kerajinan makanan oleh-oleh kerupuk batok anyaman kelapa potensi',
    },
    {
        title: 'Wisata Desa: destinasi, peta, dan panduan kunjungan',
        type: 'Halaman',
        href: pages.wisata,
        keywords:
            'wisata pantai peta destinasi rute google maps fasilitas jalan-jalan liburan mangrove nelayan pesisir potensi',
    },
    {
        title: 'Peta Desa: lokasi, titik evakuasi, dan zona rawan rob',
        type: 'Halaman',
        href: pages.petaDesa,
        keywords:
            'peta desa lokasi umkm wisata fasilitas umum atm bank pasar tambatan perahu titik kumpul evakuasi zona rawan rob banjir aman hati-hati bahaya',
    },
    {
        title: 'Info Pesisir: banjir rob, layak melaut, dan Tanya Laut',
        type: 'Halaman',
        href: pages.pesisir,
        keywords:
            'pesisir rob banjir pasang air laut nelayan melaut layak berangkat gelombang angin cuaca perahu tanya laut bmkg',
    },
    {
        title: 'Jejak Hijau: penanaman mangrove',
        type: 'Bagian Beranda',
        href: '/#jejak-hijau',
        keywords: 'mangrove bakau tanam bibit pantai lingkungan jejak hijau',
    },
    {
        title: 'Galeri foto',
        type: 'Halaman',
        href: pages.galeri,
        keywords: 'foto dokumentasi',
    },
    {
        title: 'Kirim aspirasi',
        type: 'Layanan',
        href: pages.kontak,
        keywords: 'lapor pengaduan usulan saran keluhan kontak alamat',
    },
];

/** Konten dari database dikirim dari halaman, bukan ditulis di sini. */
export type KontenCms = {
    pengumuman: Announcement[];
    berita: NewsItem[];
    agenda: AgendaItem[];
};

function kontenEntries({
    pengumuman,
    berita,
    agenda,
}: KontenCms): SearchEntry[] {
    return [
        ...berita.map((item) => ({
            title: item.title,
            type: 'Berita',
            href: pages.informasi,
            keywords: `${item.category} ${item.excerpt}`,
        })),
        ...pengumuman.map((item) => ({
            title: item.title,
            type: 'Pengumuman',
            href: informasiHref('pengumuman'),
            keywords: item.body,
        })),
        ...agenda.map((item) => ({
            title: item.title,
            type: 'Agenda',
            href: informasiHref('agenda'),
            keywords: `${item.place} ${item.category}`,
        })),
    ];
}

export function searchSite(query: string, konten: KontenCms, limit = 6) {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);

    if (terms.length === 0) {
        return [];
    }

    return [...searchIndex, ...kontenEntries(konten)]
        .map((entry) => {
            const title = entry.title.toLowerCase();
            const haystack = `${title} ${entry.keywords ?? ''}`.toLowerCase();
            const hits = terms.filter((term) => haystack.includes(term));
            const score =
                hits.length * 2 +
                terms.filter((term) => title.includes(term)).length;

            return { entry, score, all: hits.length === terms.length };
        })
        .filter((result) => result.all)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((result) => result.entry);
}
