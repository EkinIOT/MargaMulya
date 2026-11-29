import { informasiHref, pages, statistics } from '@/data/homepage';
import { hariIni } from '@/lib/agenda';
import type {
    AgendaItem,
    Announcement,
    KontakDesa,
    NewsItem,
} from '@/data/homepage';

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

/**
 * Bahan jawaban untuk Tanya Desa. Hanya berisi informasi yang sudah ada
 * di situs, supaya jawaban tidak mengarang.
 */
export const chatKnowledge: KnowledgeEntry[] = [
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
        judul: 'Transparansi anggaran desa',
        isi: 'Ringkasan APBDes (pendapatan, belanja per bidang, dan pembiayaan) ada di halaman Transparansi, bersama daftar kegiatan desa dengan foto bukti sebelum, saat, dan sesudah pengerjaan. Angka dan foto yang tampil saat ini masih Data Contoh.',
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
        isi: 'Produk warga seperti olahan ikan, kerajinan batok kelapa, dan anyaman ditampilkan di halaman UMKM Desa. Produk bisa dicari dan disaring menurut kategori, dan dipesan langsung lewat WhatsApp pembuatnya.',
        tautan: pages.umkm,
        kata: 'umkm produk jualan beli kerupuk batok anyaman usaha pesan whatsapp cari',
    },
    {
        judul: 'Mengajukan produk UMKM',
        isi: 'Warga bisa mengajukan produknya lewat formulir "Ajukan produk" di halaman UMKM Desa: isi nama pemilik, nama usaha, nama produk, kategori, harga, deskripsi, nomor WhatsApp, dan satu foto. Produk tampil di katalog setelah dicek pengelola desa. Gratis.',
        tautan: `${pages.umkm}#ajukan-produk`,
        kata: 'ajukan daftar produk jual titip katalog umkm usaha saya mendaftarkan dagangan',
    },
    {
        judul: 'Peta Desa dan zona rawan rob',
        isi: 'Halaman Peta Desa menampilkan lokasi UMKM, wisata, fasilitas umum, ATM, tambatan perahu, dan titik evakuasi. Layer Rawan Rob mewarnai zona menjadi Aman, Hati-hati, atau Bahaya dari prakiraan muka air laut dan ambang genangan tiap zona. Zona abu-abu berarti belum dinilai, bukan aman. Ini perkiraan model, bukan peringatan resmi BMKG.',
        tautan: pages.petaDesa,
        kata: 'peta desa lokasi zona rawan rob banjir aman hati-hati bahaya titik evakuasi atm bank fasilitas umkm',
    },
    {
        judul: 'Info pesisir',
        isi: 'Halaman Info Pesisir menampilkan status banjir rob 7 hari ke depan, penilaian layak melaut menurut jenis perahu, daerah tangkap, dan jam berangkat, serta Tanya Laut untuk bertanya kondisi laut. Ini perkiraan model, bukan peringatan resmi BMKG.',
        tautan: pages.pesisir,
        kata: 'pesisir rob banjir pasang surut air laut nelayan melaut layak berangkat gelombang angin cuaca perahu tanya laut',
    },
    {
        judul: 'Wisata desa',
        isi: 'Destinasi wisata desa tampil di halaman Wisata Desa, dengan fasilitas dan panduan kunjungan bila sudah diisi, peta bila titik lokasinya sudah ditandai, dan tombol buka di Google Maps.',
        tautan: pages.wisata,
        kata: 'wisata pantai peta destinasi rute lokasi jalan-jalan liburan',
    },
];

const stopwords = new Set(
    'apa apakah bagaimana gimana cara di ke dari yang dan untuk saya aku kapan berapa ada bisa desa marga mulya itu ini mau ingin tolong dong ya kak min pak bu info informasi tentang hari'.split(
        ' ',
    ),
);

/** Konten dari database dikirim dari halaman, bukan ditulis di sini. */
export type KontenCms = {
    kontak: KontakDesa;
    pengumuman: Announcement[];
    berita: NewsItem[];
    agenda: AgendaItem[];
};

/** Jawaban soal mangrove dihitung dari agenda yang ditandai Jejak Hijau. */
function jejakHijauEntries(agenda: AgendaItem[]): KnowledgeEntry[] {
    const today = hariIni();
    const selesai = agenda.filter(
        (item) => item.greenTrail && item.seedlings && item.date < today,
    );

    if (selesai.length === 0) {
        return [];
    }

    const total = selesai.reduce((sum, item) => sum + (item.seedlings ?? 0), 0);
    const rincian = selesai
        .map(
            (item) =>
                `${(item.seedlings ?? 0).toLocaleString('id-ID')} bibit (${item.title}, ${new Date(`${item.date}T12:00:00`).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })})`,
        )
        .join('; ');

    return [
        {
            judul: 'Mangrove',
            isi: `Sebanyak ${total.toLocaleString('id-ID')} bibit mangrove sudah ditanam di pesisir desa: ${rincian}.`,
            tautan: '/#jejak-hijau',
            kata: 'mangrove bakau tanam bibit pantai pesisir lingkungan jejak hijau',
        },
    ];
}

function kontenKnowledge({
    kontak,
    pengumuman,
    berita,
    agenda,
}: KontenCms): KnowledgeEntry[] {
    const kontakEntries: KnowledgeEntry[] = [];

    if (kontak.address) {
        kontakEntries.push({
            judul: 'Alamat kantor desa',
            isi: `Kantor Desa Marga Mulya berada di ${kontak.address}. Jam pelayanan masih menunggu konfirmasi Pemerintah Desa.`,
            tautan: `${pages.profil}#peta`,
            kata: 'alamat lokasi kantor balai desa dimana letak jam buka pelayanan',
        });
    }

    if (kontak.officialWebsite) {
        kontakEntries.push({
            judul: 'Situs resmi desa',
            isi: `Situs resmi Pemerintah Desa Marga Mulya ada di ${kontak.officialWebsiteLabel ?? kontak.officialWebsite}.`,
            tautan: kontak.officialWebsite,
            kata: 'situs resmi website resmi surat layanan administrasi',
        });
    }

    return [
        ...kontakEntries,
        ...jejakHijauEntries(agenda),
        ...pengumuman.map((item) => ({
            judul: `Pengumuman: ${item.title}`,
            isi: `${item.body}${item.isSample ? ' (Data Contoh)' : ''}`,
            tautan: informasiHref('pengumuman'),
            kata: 'pengumuman info terbaru',
        })),
        ...agenda.map((item) => ({
            judul: `Agenda: ${item.title}`,
            isi: `${item.title} pada ${new Date(`${item.date}T12:00:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}${item.time ? `, pukul ${item.time}` : ''}, di ${item.place}.${item.isSample ? ' (Data Contoh)' : ''}`,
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
