/* Bentuk data GET /pesisir/peta dan aturan warna peta kondisi laut. */

export type Keputusan =
    | 'layak'
    | 'hati_hati'
    | 'tidak_layak'
    | 'tidak_diketahui';

export type KondisiJam = {
    status: string;
    angin_kn: number | null;
    hembusan_kn: number | null;
    arah: string | null;
    arah_derajat: number | null;
    gelombang_m: number | null;
    hujan_mm: number | null;
    suhu_c: number | null;
};

export type Faktor = {
    nama: string;
    status: string;
    pesan: string | null;
    jam: string | null;
};

export type LangkahTitik = {
    keputusan: Keputusan;
    label: string;
    ringkasan: string;
    jendela: string | null;
    kondisi: KondisiJam | null;
    faktor: Faktor[];
    data_kurang: string[];
    saran: {
        pulang_sebelum_label?: string;
        berangkat_tenang_label?: string;
        berangkat_tanpa_bahaya_label?: string;
        tidak_ada_jendela_48_jam?: boolean;
    } | null;
};

export type TitikLaut = {
    kunci: string;
    nama: string;
    lat: number;
    lon: number;
    radius_m: number;
    durasi_jam: number;
    langkah: LangkahTitik[];
};

export type LangkahWaktu = {
    jam: number;
    waktu: string;
    label: string;
    jam_wib: string;
};

export type PetaData = {
    diperbarui: string;
    diperbarui_label: string;
    zona_waktu: string;
    jenis_data: string;
    desa: { nama: string; lat: number; lon: number };
    perahu: {
        nama: string;
        panjang_m: number;
        batas_angin_kn: number;
        batas_gelombang_m: number;
        waspada_gelombang_m: number;
    } | null;
    langkah: LangkahWaktu[];
    titik: TitikLaut[];
    sumber: { nama: string; status: string }[];
};

export type LapisId =
    | 'kelayakan'
    | 'gelombang'
    | 'angin'
    | 'arah'
    | 'hujan'
    | 'suhu';

/** Semantik kelayakan. Selalu dipasangkan dengan simbol dan teks, tidak hanya warna. */
export const KEPUTUSAN: Record<
    Keputusan,
    { warna: string; teks: string; simbol: string; label: string }
> = {
    layak: { warna: '#2e7d4f', teks: '#ffffff', simbol: '✓', label: 'Layak' },
    hati_hati: {
        warna: '#d9ae25',
        teks: '#2f2504',
        simbol: '!',
        label: 'Hati-hati',
    },
    tidak_layak: {
        warna: '#b42323',
        teks: '#ffffff',
        simbol: '✕',
        label: 'Tidak layak',
    },
    tidak_diketahui: {
        warna: '#68716c',
        teks: '#ffffff',
        simbol: '?',
        label: 'Tidak diketahui',
    },
};

export function keputusanAman(k: string | undefined | null): Keputusan {
    return k && k in KEPUTUSAN ? (k as Keputusan) : 'tidak_diketahui';
}

export type Kelas = { batas: number; warna: string; label: string };

/** Skala berurutan satu warna per lapis. `batas` adalah batas atas (eksklusif) kelas. */
export const SKALA: Record<'gelombang' | 'angin' | 'hujan' | 'suhu', Kelas[]> =
    {
        gelombang: [
            { batas: 0.5, warna: '#cfe9e5', label: '< 0,5 m' },
            { batas: 1.0, warna: '#8fcdc5', label: '0,5 sampai 1,0 m' },
            { batas: 1.5, warna: '#3f9a92', label: '1,0 sampai 1,5 m' },
            { batas: Infinity, warna: '#17625d', label: '≥ 1,5 m' },
        ],
        angin: [
            { batas: 6, warna: '#e8e0f2', label: '< 6 kn' },
            { batas: 11, warna: '#c0aedb', label: '6 sampai 11 kn' },
            { batas: 15, warna: '#8765b5', label: '11 sampai 15 kn' },
            {
                batas: Infinity,
                warna: '#53318a',
                label: '≥ 15 kn (batas BMKG)',
            },
        ],
        hujan: [
            { batas: 0.1, warna: '#e9eef2', label: 'Tidak hujan' },
            { batas: 2, warna: '#b3cde0', label: 'Ringan, < 2 mm/jam' },
            {
                batas: 10,
                warna: '#5f93b8',
                label: 'Sedang, 2 sampai 10 mm/jam',
            },
            { batas: Infinity, warna: '#26527a', label: 'Lebat, ≥ 10 mm/jam' },
        ],
        // Skala warna hanya untuk tampilan, bukan batas keselamatan.
        suhu: [
            { batas: 28, warna: '#fdecc8', label: '< 28 °C' },
            { batas: 30, warna: '#f6c177', label: '28 sampai 30 °C' },
            { batas: 32, warna: '#e8894a', label: '30 sampai 32 °C' },
            { batas: Infinity, warna: '#b8431f', label: '≥ 32 °C' },
        ],
    };

export function kelasDari(
    jenis: 'gelombang' | 'angin' | 'hujan' | 'suhu',
    nilai: number | null,
): Kelas | null {
    if (nilai === null || Number.isNaN(nilai)) {
        return null;
    }

    return SKALA[jenis].find((k) => nilai < k.batas) ?? null;
}

/** Warna teks (gelap atau terang) yang terbaca di atas warna latar `hex`. */
export function warnaTeksDi(hex: string): string {
    const h = hex.replace('#', '');
    const [r, g, b] = [0, 2, 4].map((i) => {
        const c = parseInt(h.slice(i, i + 2), 16) / 255;

        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });

    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#1b2620' : '#ffffff';
}

export const LAPIS: {
    id: LapisId;
    label: string;
    satuan: string;
    keterangan: string;
}[] = [
    {
        id: 'kelayakan',
        label: 'Kelayakan',
        satuan: '',
        keterangan:
            'Penilaian seluruh perjalanan dari jam berangkat yang dipilih, sesuai profil perahu.',
    },
    {
        id: 'gelombang',
        label: 'Gelombang',
        satuan: 'm',
        keterangan: 'Tinggi gelombang signifikan pada jam berangkat.',
    },
    {
        id: 'angin',
        label: 'Angin',
        satuan: 'kn',
        keterangan:
            'Kecepatan angin 10 m pada jam berangkat (1 kn ≈ 1,85 km/jam).',
    },
    {
        id: 'arah',
        label: 'Arah angin',
        satuan: '',
        keterangan:
            'Panah menunjuk ke arah angin bertiup. Nama arah menunjukkan dari mana angin datang.',
    },
    {
        id: 'hujan',
        label: 'Hujan',
        satuan: 'mm/jam',
        keterangan: 'Curah hujan pada jam berangkat.',
    },
    {
        id: 'suhu',
        label: 'Suhu',
        satuan: '°C',
        keterangan:
            'Suhu udara 2 m pada jam berangkat. Skala warna hanya untuk tampilan, bukan batas keselamatan.',
    },
];

export function angka(n: number | null | undefined, digit = 1): string {
    return n === null || n === undefined || Number.isNaN(n)
        ? '-'
        : n.toLocaleString('id-ID', {
              maximumFractionDigits: digit,
              minimumFractionDigits: 0,
          });
}

/** "+3 jam", "Sekarang". */
export function labelLangkah(jam: number): string {
    return jam === 0 ? 'Sekarang' : `+${jam} jam`;
}

/** Keterangan jarak waktu untuk teks panjang: "Sekarang" atau "3 jam lagi". */
export function jarakWaktu(jam: number): string {
    return jam === 0 ? 'Sekarang' : `${jam} jam lagi`;
}

export function labelPendek(jam: number): string {
    return jam === 0 ? 'Kini' : `+${jam}j`;
}

/** Nilai `datetime-local` (waktu lokal WIB) dari penanda waktu ISO "2026-11-30T06:00:00+07:00". */
export function keInputWaktu(iso: string): string {
    return iso.slice(0, 16);
}

/** Profil perahu bersama peta dan form Cek Layak Melaut. String kosong = pakai bawaan server. */
export type Profil = { perahu: string; panjang: string; durasi: string };
