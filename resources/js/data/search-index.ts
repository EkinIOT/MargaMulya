import { agenda, informasiHref, news, pages } from '@/data/homepage';
import type { Announcement } from '@/data/homepage';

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
        title: 'Potensi dan produk UMKM',
        type: 'Halaman',
        href: pages.potensi,
        keywords: 'umkm jualan produk kerupuk batok anyaman mangrove perikanan',
    },
    {
        title: 'Jejak Hijau: mangrove dan Bank Sampah',
        type: 'Halaman',
        href: pages.jejak,
        keywords: 'bank sampah tabungan setor harga sampah mangrove lingkungan',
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
    ...news.map((item) => ({
        title: item.title,
        type: 'Berita',
        href: pages.informasi,
        keywords: `${item.category} ${item.excerpt}`,
    })),
    ...agenda.map((item) => ({
        title: item.title,
        type: 'Agenda',
        href: informasiHref('agenda'),
        keywords: `${item.place} ${item.category}`,
    })),
];

/** Pengumuman berasal dari database, jadi dikirim dari halaman, bukan ditulis di sini. */
function pengumumanEntries(pengumuman: Announcement[]): SearchEntry[] {
    return pengumuman.map((item) => ({
        title: item.title,
        type: 'Pengumuman',
        href: informasiHref('pengumuman'),
        keywords: item.body,
    }));
}

export function searchSite(
    query: string,
    pengumuman: Announcement[] = [],
    limit = 6,
) {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);

    if (terms.length === 0) {
        return [];
    }

    return [...searchIndex, ...pengumumanEntries(pengumuman)]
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
