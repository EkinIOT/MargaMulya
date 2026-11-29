import { CircleHelp, ShieldCheck, TriangleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Bentuk data dari endpoint /pesisir/* (lihat docs/PESISIR.md)        */
/* ------------------------------------------------------------------ */

export type PuncakRob = {
    label_waktu: string;
    level: string;
    label: string;
    muka_air_total_m: number;
    perkiraan_genangan_m: number | null;
};

export type Rob = {
    status: string;
    label: string;
    ringkasan: string;
    mode: string;
    keyakinan: string;
    puncak: PuncakRob[];
    puncak_berikut: PuncakRob | null;
    tindakan: string[];
    ambang?: {
        terkalibrasi_m: number | null;
        statistik_waspada_m: number | null;
        statistik_siaga_m: number | null;
        noaa_minor_m: number | null;
        mhhw_m: number | null;
    };
    diperbarui?: string;
    sumber?: unknown;
    catatan?: string[];
};

export type Prospek = {
    tersedia: boolean;
    hari?: {
        tanggal: string;
        puncak: string | null;
        perkiraan_m: number | null;
        level: string;
    }[];
};

export type Indikator = {
    nama: string;
    status: string;
    pesan?: string;
    nilai?: number;
    satuan?: string;
};

export type Melaut = {
    keputusan: string;
    label: string;
    ringkasan: string;
    jendela: { label: string; durasi_jam: number };
    perahu: { kunci?: string | null; nama?: string };
    zona: { kunci: string | null; nama: string };
    indikator: Indikator[];
    jam: {
        waktu?: string;
        jam: string;
        status: string;
        angin_kn: number | null;
        hembusan_kn?: number | null;
        arah_angin?: string | null;
        gelombang_m: number | null;
        hujan_mm?: number | null;
    }[];
    data_kurang?: string[];
    saran: {
        pulang_sebelum_label?: string;
        berangkat_label?: string;
        berangkat_alternatif_label?: string;
    } | null;
    catatan?: string[];
};

export type Pilihan = {
    zona: { kunci: string; nama: string; durasi_bawaan_jam?: number }[];
    perahu: { kunci: string; nama: string; panjang_bawaan_m?: number }[];
    bawaan: { zona: string; perahu: string };
};

/* ------------------------------------------------------------------ */
/* Pengambil data                                                      */
/* ------------------------------------------------------------------ */

export type Keadaan<T> = {
    status: 'memuat' | 'gagal' | 'siap';
    data: T | null;
};

export function useJson<T>(url: string | null): Keadaan<T> {
    const [keadaan, setKeadaan] = useState<Keadaan<T> & { url: string | null }>(
        {
            status: 'memuat',
            data: null,
            url,
        },
    );

    useEffect(() => {
        if (!url) {
            return;
        }

        const batal = new AbortController();

        fetch(url, {
            headers: { Accept: 'application/json' },
            signal: batal.signal,
        })
            .then((res) => {
                if (!res.ok) {
                    throw new Error(String(res.status));
                }

                return res.json() as Promise<T>;
            })
            .then((data) => setKeadaan({ status: 'siap', data, url }))
            .catch((galat: unknown) => {
                if ((galat as { name?: string })?.name !== 'AbortError') {
                    setKeadaan({ status: 'gagal', data: null, url });
                }
            });

        return () => batal.abort();
    }, [url]);

    // Selama alamat baru belum selesai dimuat, tampilkan keadaan memuat.
    return keadaan.url === url ? keadaan : { status: 'memuat', data: null };
}

/* ------------------------------------------------------------------ */
/* Warna status: selalu disertai ikon dan teks, tidak hanya warna      */
/* ------------------------------------------------------------------ */

export const WARNA = {
    baik: 'border-navy bg-navy text-white',
    waspada: 'border-[#8a6a12] bg-[#f3e9c6] text-[#5c4709]',
    siaga: 'border-[#a14a12] bg-[#f6dfcc] text-[#6e300a]',
    bahaya: 'border-[#9b1c1c] bg-[#f4d4d4] text-[#6b1212]',
    netral: 'border-stone bg-white text-ink',
} as const;

export const TINGKAT: Record<string, keyof typeof WARNA> = {
    aman: 'baik',
    waspada: 'waspada',
    siaga: 'siaga',
    awas: 'bahaya',
    layak: 'baik',
    hati_hati: 'waspada',
    tidak_layak: 'bahaya',
};

function ikonTingkat(kunci: keyof typeof WARNA) {
    if (kunci === 'baik') return ShieldCheck;
    if (kunci === 'netral') return CircleHelp;

    return TriangleAlert;
}

export function Lencana({ nilai, label }: { nilai: string; label: string }) {
    const kunci = TINGKAT[nilai] ?? 'netral';
    const Ikon = ikonTingkat(kunci);

    return (
        <p
            className={cn(
                'inline-flex items-center gap-2.5 border-[1.5px] px-4 py-2.5 font-display text-[1.375rem] leading-none font-bold',
                WARNA[kunci],
            )}
        >
            <Ikon className="size-5" aria-hidden="true" />
            {label}
        </p>
    );
}

export const SEL_JAM: Record<string, string> = {
    ok: 'bg-navy/80',
    info: 'bg-navy/80',
    waspada: 'bg-[#c9a227]',
    bahaya: 'bg-[#b42323]',
};

/* ------------------------------------------------------------------ */
/* Kartu                                                               */
/* ------------------------------------------------------------------ */

export function KartuKosong({
    keadaan,
    judulGagal,
}: {
    keadaan: 'memuat' | 'gagal';
    judulGagal: string;
}) {
    return keadaan === 'memuat' ? (
        <div className="flex flex-col gap-3" aria-busy="true">
            <div className="h-11 w-44 animate-pulse bg-tint" />
            <div className="h-4 w-full animate-pulse bg-tint" />
            <div className="h-4 w-4/5 animate-pulse bg-tint" />
            <p className="sr-only">Memuat data pesisir</p>
        </div>
    ) : (
        <p className="mm-muted text-[1rem] leading-[1.6] text-ink-muted">
            {judulGagal} Cek Info BMKG atau tanya perangkat desa sebelum
            memutuskan.
        </p>
    );
}

export const pilihClass =
    'min-h-11 w-full rounded-none border-[1.5px] border-stone bg-white px-3 text-[0.9375rem] text-ink focus-visible:border-navy';
