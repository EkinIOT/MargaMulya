import {
    informasiHref,
    jejakHijau,
    pages,
    site,
    statistics,
} from '@/data/homepage';
import type { AgendaItem, Announcement, NewsItem } from '@/data/homepage';

export type KnowledgeEntry = {
    judul: string;
    isi: string;
    tautan: string;
    /** Kata lain yang mungkin dipakai warga. */
    kata?: string;
};

const stat = (id: string) => statistics.find((item) => item.id === id);
const penduduk = stat('penduduk');
const luas = stat('luas');
const bankSampah = jejakHijau.bankSampah;

/**
 * Bahan jawaban untuk Tanya Desa. Hanya berisi informasi yang sudah ada
 * di situs, supaya jawaban tidak mengarang.
 */
export const chatKnowledge: KnowledgeEntry[] = [
    {
        judul: 'Alamat kantor desa',
        isi: `Kantor Desa Marga Mulya berada di ${site.address}. Jam pelayanan masih menunggu konfirmasi Pemerintah Desa.`,
        tautan: `${pages.profil}#peta`,
        kata: 'alamat lokasi kantor balai desa dimana letak jam buka pelayanan',
    },
    {
        judul: 'Cara mengirim aspirasi',
        isi: 'Usulan, pertanyaan, atau laporan bisa dikirim lewat formulir aspirasi di halaman Kontak. Pilih kategori, tulis pesan, lalu kirim.',
        tautan: pages.kontak,
        kata: 'aspirasi lapor pengaduan keluhan usulan saran kritik kontak',
    },
    {
        judul: 'Jumlah penduduk dan luas wilayah',
        isi: `Penduduk Desa Marga Mulya ${penduduk?.value.toLocaleString('id-ID')} jiwa (${penduduk?.source}). Luas wilayah ${luas?.value.toLocaleString('id-ID')} km² (${luas?.source}).`,
        tautan: `${pages.profil}#wilayah`,
        kata: 'penduduk jiwa warga jumlah luas wilayah km statistik',
    },
    {
        judul: 'Bank Sampah',
        isi: `Program Bank Sampah di desa mencatat ${bankSampah.facts.map((item) => `${item.value} ${item.label}`).join(', ')}. Jadwal setor dan harga per kilogram akan diumumkan Pemerintah Desa.`,
        tautan: pages.jejak,
        kata: 'bank sampah setor tabungan harga pilah plastik kardus nasabah rt',
    },
    {
        judul: 'Mangrove',
        isi: 'Sebanyak 2.000 bibit mangrove sudah ditanam di pesisir desa: 1.000 bibit pada April 2025 dan 1.000 bibit pada Greener Day, Agustus 2026.',
        tautan: pages.jejak,
        kata: 'mangrove bakau tanam bibit pantai pesisir lingkungan',
    },
    {
        judul: 'Transparansi anggaran desa',
        isi: 'Ringkasan APBDes (pendapatan, belanja per bidang, dan pembiayaan) ada di halaman Transparansi. Angka yang tampil saat ini masih Data Contoh.',
        tautan: pages.transparansi,
        kata: 'apbdes anggaran dana desa keuangan belanja pendapatan transparansi',
    },
    {
        judul: 'Visi dan misi desa',
        isi: 'Visi dan misi desa ada di halaman Profil Desa. Isi yang tampil saat ini masih contoh sampai Pemerintah Desa mengisinya.',
        tautan: `${pages.profil}#visi-misi`,
        kata: 'visi misi tujuan',
    },
    {
        judul: 'Produk UMKM warga',
        isi: 'Produk warga seperti olahan ikan, kerajinan batok kelapa, dan anyaman ditampilkan di halaman Potensi & UMKM.',
        tautan: pages.potensi,
        kata: 'umkm produk jualan beli kerupuk batok anyaman usaha',
    },
    {
        judul: 'Situs resmi desa',
        isi: `Situs resmi Pemerintah Desa Marga Mulya ada di ${site.officialWebsiteLabel}.`,
        tautan: site.officialWebsite,
        kata: 'situs resmi website resmi surat layanan administrasi',
    },
];

const stopwords = new Set(
    'apa apakah bagaimana gimana cara di ke dari yang dan untuk saya aku kapan berapa ada bisa desa marga mulya itu ini mau ingin tolong dong ya kak min pak bu info informasi tentang hari'.split(
        ' ',
    ),
);

/** Konten dari database dikirim dari halaman, bukan ditulis di sini. */
export type KontenCms = {
    pengumuman: Announcement[];
    berita: NewsItem[];
    agenda: AgendaItem[];
};

function kontenKnowledge({
    pengumuman,
    berita,
    agenda,
}: KontenCms): KnowledgeEntry[] {
    return [
        ...pengumuman.map((item) => ({
            judul: `Pengumuman: ${item.title}`,
            isi: `${item.body}${item.isSample ? ' (Data Contoh)' : ''}`,
            tautan: informasiHref('pengumuman'),
            kata: 'pengumuman info terbaru',
        })),
        ...agenda.map((item) => ({
            judul: `Agenda: ${item.title}`,
            isi: `${item.title} pada ${new Date(`${item.date}T12:00:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}, pukul ${item.time}, di ${item.place}.${item.isSample ? ' (Data Contoh)' : ''}`,
            tautan: informasiHref('agenda'),
            kata: `agenda jadwal kegiatan kapan ${item.category}`,
        })),
        ...berita.map((item) => ({
            judul: `Berita: ${item.title}`,
            isi: `${item.excerpt} (${item.date})`,
            tautan: pages.informasi,
            kata: `berita kabar ${item.category}`,
        })),
    ];
}

/** Cari bahan jawaban yang paling cocok dengan pertanyaan. */
export function findKnowledge(question: string, konten: KontenCms, limit = 4) {
    const terms = question
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .split(/\s+/)
        .filter((term) => term.length > 1 && !stopwords.has(term));

    if (terms.length === 0) {
        return [];
    }

    return [...chatKnowledge, ...kontenKnowledge(konten)]
        .map((entry) => {
            const title = entry.judul.toLowerCase();
            const text =
                `${title} ${entry.kata ?? ''} ${entry.isi}`.toLowerCase();
            const hits = terms.filter((term) => text.includes(term));
            const strong = terms.filter(
                (term) => title.includes(term) || entry.kata?.includes(term),
            );
            // Bahan inti (bukan pengumuman, agenda, berita) didahulukan bila sama kuat.
            const core = entry.judul.includes(':') ? 0 : 0.5;

            return {
                entry,
                score: hits.length + strong.length + core,
                // Lebih dari separuh kata penting harus cocok, supaya
                // pertanyaan di luar topik desa tidak dipaksa dijawab.
                relevant: hits.length * 2 > terms.length,
            };
        })
        .filter((result) => result.relevant)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((result) => result.entry);
}
