import type { ImageKey } from '@/data/homepage';

/** Foto dari CMS: unggahan admin (`src`) atau foto bawaan situs (`imageKey`). */
export type FotoSumber = {
    src: string | null;
    imageKey: ImageKey | null;
};

export type Produk = FotoSumber & {
    id: number;
    name: string;
    category: string;
    maker: string | null;
    price: number | null;
    priceUnit: string | null;
    description: string;
    whatsapp: string | null;
    featured: boolean;
    isSample: boolean;
};

export type Destinasi = FotoSumber & {
    id: number;
    name: string;
    category: string;
    summary: string;
    paragraphs: string[];
    address: string | null;
    lat: number | null;
    lng: number | null;
    mapUrl: string | null;
    hours: string | null;
    ticket: string | null;
    facilities: string[];
    activities: string[];
    directions: string[];
    isSample: boolean;
};
