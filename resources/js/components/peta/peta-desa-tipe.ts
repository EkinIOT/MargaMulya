import {
    Anchor,
    Banknote,
    GraduationCap,
    HeartPulse,
    Landmark,
    ShoppingBasket,
    Store,
    TreePalm,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/** Titik di peta wisata: destinasi wisata, atau titik buatan admin (UMKM, ATM, fasilitas, dan lain-lain). */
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

export type KategoriDesa = { key: string; label: string };

export type Pilihan = { jenis: 'titik'; id: string };

export const IKON_KATEGORI: Record<string, LucideIcon> = {
    wisata: TreePalm,
    umkm: Store,
    fasum: Landmark,
    pendidikan: GraduationCap,
    kesehatan: HeartPulse,
    keuangan: Banknote,
    pasar: ShoppingBasket,
    tambatan: Anchor,
};
