import {
    Anchor,
    Banknote,
    GraduationCap,
    HeartPulse,
    Landmark,
    LifeBuoy,
    ShoppingBasket,
    Store,
    TreePalm,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** Titik di Peta Desa: wisata (dari destinasi), atau titik buatan admin (UMKM, fasilitas, dan lain-lain). */
export type TitikDesa = {
    id: string;
    name: string;
    category: string;
    categoryLabel: string;
    note: string | null;
    address: string | null;
    hours: string | null;
    lat: number;
    lng: number;
    isSample: boolean;
};

export type ZonaDesa = {
    id: number;
    name: string;
    note: string | null;
    polygon: [number, number][];
    /** Muka air total (m, datum model Open-Meteo) saat zona mulai tergenang. */
    threshold: number | null;
    basis: string | null;
    isSample: boolean;
};

export type KategoriDesa = { key: string; label: string };

export type StatusZona = 'aman' | 'hati_hati' | 'bahaya' | 'belum_dinilai';

/**
 * Tampilan tiap status. Warna tidak pernah satu-satunya penanda: ada label teks,
 * dan garis yang berbeda (putus-putus untuk Hati-hati, tebal untuk Bahaya).
 */
export const STATUS: Record<
    StatusZona,
    {
        label: string;
        warna: string;
        isi: number;
        tebal: number;
        garis: string | undefined;
        arti: string;
    }
> = {
    aman: {
        label: 'Aman',
        warna: '#2f7d4f',
        isi: 0.22,
        tebal: 2,
        garis: undefined,
        arti: 'Air laut diperkirakan tidak sampai ambang genangan zona.',
    },
    hati_hati: {
        label: 'Hati-hati',
        warna: '#b7791f',
        isi: 0.3,
        tebal: 3,
        garis: '8 5',
        arti: 'Air laut diperkirakan mendekati ambang genangan zona.',
    },
    bahaya: {
        label: 'Bahaya',
        warna: '#b3261e',
        isi: 0.38,
        tebal: 4,
        garis: undefined,
        arti: 'Air laut diperkirakan melewati ambang genangan zona.',
    },
    belum_dinilai: {
        label: 'Belum dinilai',
        warna: '#6b7280',
        isi: 0.14,
        tebal: 2,
        garis: '2 6',
        arti: 'Zona belum punya ambang genangan, atau data laut belum terbaca.',
    },
};

export type PuncakZona = {
    waktu: string;
    label_waktu: string;
    muka_air_total_m: number;
    level_desa: string;
    label_desa: string;
};

/** Jawaban GET /pesisir/zona-rob. */
export type ZonaRobData = {
    tersedia: boolean;
    diperbarui: string | null;
    desa: {
        status: string;
        label: string;
        ringkasan: string;
        mode: string;
        keyakinan: string;
    };
    sigma_m: number;
    puncak: PuncakZona[];
    zona: {
        id: number;
        status: StatusZona[];
        selisih_cm: (number | null)[];
        peluang: (number | null)[];
        alasan: string[];
    }[];
    catatan: string[];
};

export type Pilihan =
    | { jenis: 'titik'; id: string }
    | { jenis: 'zona'; id: number };

export function pusatZona(poligon: [number, number][]): [number, number] {
    const n = poligon.length || 1;

    return [
        poligon.reduce((a, p) => a + p[0], 0) / n,
        poligon.reduce((a, p) => a + p[1], 0) / n,
    ];
}

/** Jarak lurus dua koordinat dalam meter (haversine). */
export function jarakM(a: [number, number], b: [number, number]): number {
    const R = 6371008.8;
    const rad = (d: number) => (d * Math.PI) / 180;
    const dLat = rad(b[0] - a[0]);
    const dLon = rad(b[1] - a[1]);
    const h =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;

    return 2 * R * Math.asin(Math.sqrt(h));
}

export function labelJarak(m: number): string {
    return m < 1000
        ? `${Math.round(m / 10) * 10} m`
        : `${(m / 1000).toFixed(1).replace('.', ',')} km`;
}

export const IKON_KATEGORI: Record<string, LucideIcon> = {
    wisata: TreePalm,
    umkm: Store,
    fasum: Landmark,
    pendidikan: GraduationCap,
    kesehatan: HeartPulse,
    keuangan: Banknote,
    pasar: ShoppingBasket,
    tambatan: Anchor,
    evakuasi: LifeBuoy,
};

export type ZonaTampil = ZonaDesa & { status: StatusZona };
