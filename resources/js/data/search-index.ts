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
        title: 'UMKM dan Wisata',
        type: 'Halaman',
        href: pages.potensi,
        keywords: 'umkm jualan produk kerupuk batok anyaman mangrove perikanan',
    },
    {
        title: 'Wisata desa: peta dan destinasi',
        type: 'Bagian Halaman',
        href: `${pages.potensi}#wisata`,
        keywords:
            'wisata pantai peta destinasi rute google maps fasilitas jalan-jalan',
    },
    {
        title: 'Produk UMKM: cari dan pesan lewat WhatsApp',
        type: 'Bagian Halaman',
        href: `${pages.potensi}#umkm`,
        keywords:
            'produk umkm cari beli pesan whatsapp harga kerajinan makanan oleh-oleh',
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
