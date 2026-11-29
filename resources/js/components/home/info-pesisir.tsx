import {
    Anchor,
    CircleHelp,
    ShieldCheck,
    Ship,
    TriangleAlert,
    Waves,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { CoastOrnament, SandRule } from './ornaments';
import { Container, Reveal } from './primitives';

/* ------------------------------------------------------------------ */
/* Bentuk data dari endpoint /pesisir/* (lihat docs/PESISIR.md)        */
/* ------------------------------------------------------------------ */

type PuncakRob = {
    label_waktu: string;
    level: string;
    label: string;
    muka_air_total_m: number;
    perkiraan_genangan_m: number | null;
};

type Rob = {
    status: string;
    label: string;
    ringkasan: string;
    mode: string;
    keyakinan: string;
    puncak: PuncakRob[];
    puncak_berikut: PuncakRob | null;
    tindakan: string[];
};

type Indikator = {
    nama: string;
    status: string;
    pesan?: string;
    nilai?: number;
    satuan?: string;
};

type Melaut = {
    keputusan: string;
    label: string;
    ringkasan: string;
    jendela: { label: string; durasi_jam: number };
    perahu: { kunci?: string | null; nama?: string };
    zona: { kunci: string | null; nama: string };
    indikator: Indikator[];
    jam: {
        jam: string;
        status: string;
        angin_kn: number | null;
        gelombang_m: number | null;
    }[];
    saran: { pulang_sebelum_label?: string } | null;
};

type Pilihan = {
    zona: { kunci: string; nama: string }[];
    perahu: { kunci: string; nama: string }[];
    bawaan: { zona: string; perahu: string };
};

/* ------------------------------------------------------------------ */
/* Pengambil data                                                      */
/* ------------------------------------------------------------------ */

type Keadaan<T> = { status: 'memuat' | 'gagal' | 'siap'; data: T | null };

function useJson<T>(url: string | null): Keadaan<T> {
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

const WARNA = {
    baik: 'border-navy bg-navy text-white',
    waspada: 'border-[#8a6a12] bg-[#f3e9c6] text-[#5c4709]',
    siaga: 'border-[#a14a12] bg-[#f6dfcc] text-[#6e300a]',
    bahaya: 'border-[#9b1c1c] bg-[#f4d4d4] text-[#6b1212]',
    netral: 'border-stone bg-white text-ink',
} as const;

const TINGKAT: Record<string, keyof typeof WARNA> = {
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

function Lencana({ nilai, label }: { nilai: string; label: string }) {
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

const SEL_JAM: Record<string, string> = {
    ok: 'bg-navy/80',
    info: 'bg-navy/80',
    waspada: 'bg-[#c9a227]',
    bahaya: 'bg-[#b42323]',
};

/* ------------------------------------------------------------------ */
/* Kartu                                                               */
/* ------------------------------------------------------------------ */

function KartuKosong({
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

function KartuRob() {
    const { status, data } = useJson<Rob>('/pesisir/rob');

    return (
        <article
            aria-labelledby="rob-title"
            className="flex flex-col gap-5 border border-stone bg-white p-5 sm:p-6"
        >
            <header className="flex items-center gap-3">
                <Waves className="size-5 text-steel" aria-hidden="true" />
                <h3
                    id="rob-title"
                    className="font-display text-[1.25rem] leading-tight font-semibold text-navy"
                >
                    Banjir rob, 7 hari ke depan
                </h3>
            </header>

            {status !== 'siap' || !data ? (
                <KartuKosong
                    keadaan={status === 'memuat' ? 'memuat' : 'gagal'}
                    judulGagal="Status rob belum bisa dimuat."
                />
            ) : (
                <>
                    <Lencana nilai={data.status} label={data.label} />
                    <p className="text-[1.0625rem] leading-[1.6] text-ink">
                        {data.ringkasan}
                    </p>

                    {data.puncak.length > 0 && (
                        <div>
                            <p className="mm-muted mb-2 text-[0.8125rem] font-semibold tracking-[0.08em] text-ink-muted uppercase">
                                Puncak pasang berikutnya
                            </p>
                            <ul className="divide-y divide-stone border-y border-stone">
                                {data.puncak.slice(0, 3).map((p) => (
                                    <li
                                        key={p.label_waktu}
                                        className="flex items-baseline justify-between gap-4 py-2.5"
                                    >
                                        <span className="text-[0.9375rem] text-ink">
                                            {p.label_waktu}
                                        </span>
                                        <span className="shrink-0 text-[0.9375rem] font-semibold text-navy">
                                            {p.label} ·{' '}
                                            {p.muka_air_total_m.toFixed(2)} m
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {data.tindakan.length > 0 && (
                        <div>
                            <p className="mm-muted mb-2 text-[0.8125rem] font-semibold tracking-[0.08em] text-ink-muted uppercase">
                                Yang perlu dilakukan
                            </p>
                            <ul className="flex flex-col gap-1.5">
                                {data.tindakan.slice(0, 3).map((t) => (
                                    <li
                                        key={t}
                                        className="flex gap-2.5 text-[0.9375rem] leading-[1.55] text-ink"
                                    >
                                        <span
                                            aria-hidden="true"
                                            className="mt-[0.6em] size-1.5 shrink-0 bg-steel"
                                        />
                                        {t}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <p className="mm-muted text-[0.8125rem] leading-[1.5] text-ink-muted">
                        Keyakinan {data.keyakinan}.{' '}
                        {data.mode === 'terkalibrasi'
                            ? 'Memakai ambang rob desa.'
                            : 'Belum memakai ambang rob desa, jadi ini perbandingan dengan 3 bulan terakhir, bukan tinggi genangan.'}
                    </p>
                </>
            )}
        </article>
    );
}

const pilihClass =
    'min-h-11 w-full rounded-none border-[1.5px] border-stone bg-white px-3 text-[0.9375rem] text-ink focus-visible:border-navy';

function KartuMelaut() {
    const pilihan = useJson<Pilihan>('/pesisir/pilihan');
    const [perahu, setPerahu] = useState('');
    const [zona, setZona] = useState('');

    const bawaan = pilihan.data?.bawaan;
    const perahuDipakai = perahu || bawaan?.perahu || '';
    const zonaDipakai = zona || bawaan?.zona || '';
    const url = pilihan.data
        ? `/pesisir/melaut?perahu=${encodeURIComponent(perahuDipakai)}&zona=${encodeURIComponent(zonaDipakai)}`
        : null;
    const hasil = useJson<Melaut>(url);
    const data = hasil.data;
    const terburuk = (data?.indikator ?? [])
        .filter((i) => i.status === 'bahaya' || i.status === 'waspada')
        .sort((a, b) =>
            a.status === b.status ? 0 : a.status === 'bahaya' ? -1 : 1,
        )
        .slice(0, 3);

    return (
        <article
            aria-labelledby="melaut-title"
            className="flex flex-col gap-5 border border-stone bg-white p-5 sm:p-6"
        >
            <header className="flex items-center gap-3">
                <Ship className="size-5 text-steel" aria-hidden="true" />
                <h3
                    id="melaut-title"
                    className="font-display text-[1.25rem] leading-tight font-semibold text-navy"
                >
                    Layak melaut
                </h3>
            </header>

            {pilihan.data && (
                <div className="grid gap-3 sm:grid-cols-2">
                    <label className="flex flex-col gap-1.5 text-[0.8125rem] font-semibold text-ink-muted">
                        <span className="mm-muted">Jenis perahu</span>
                        <select
                            value={perahuDipakai}
                            onChange={(e) => setPerahu(e.target.value)}
                            className={pilihClass}
                        >
                            {pilihan.data.perahu.map((p) => (
                                <option key={p.kunci} value={p.kunci}>
                                    {p.nama}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="flex flex-col gap-1.5 text-[0.8125rem] font-semibold text-ink-muted">
                        <span className="mm-muted">Daerah tangkap</span>
                        <select
                            value={zonaDipakai}
                            onChange={(e) => setZona(e.target.value)}
                            className={pilihClass}
                        >
                            {pilihan.data.zona.map((z) => (
                                <option key={z.kunci} value={z.kunci}>
                                    {z.nama}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>
            )}

            {pilihan.status === 'gagal' ||
            (pilihan.data && hasil.status === 'gagal') ? (
                <KartuKosong
                    keadaan="gagal"
                    judulGagal="Penilaian melaut belum bisa dimuat."
                />
            ) : !data ? (
                <KartuKosong keadaan="memuat" judulGagal="" />
            ) : (
                <div aria-live="polite" className="flex flex-col gap-5">
                    <div className="flex flex-col gap-2">
                        <Lencana nilai={data.keputusan} label={data.label} />
                        <p className="mm-muted text-[0.875rem] text-ink-muted">
                            {data.zona.nama} · {data.jendela.label}
                        </p>
                    </div>
                    <p className="text-[1.0625rem] leading-[1.6] text-ink">
                        {data.ringkasan}
                    </p>

                    {data.jam.length > 0 && (
                        <div>
                            <p className="mm-muted mb-2 text-[0.8125rem] font-semibold tracking-[0.08em] text-ink-muted uppercase">
                                Kondisi tiap jam
                            </p>
                            <ul
                                className="flex h-3 gap-px"
                                aria-label="Kondisi laut per jam selama perjalanan"
                            >
                                {data.jam.map((j) => (
                                    <li
                                        key={j.jam}
                                        title={`${j.jam} WIB: ${j.status === 'bahaya' ? 'bahaya' : j.status === 'waspada' ? 'waspada' : 'baik'}${j.angin_kn !== null ? `, angin ${j.angin_kn} kn` : ''}${j.gelombang_m !== null ? `, ombak ${j.gelombang_m} m` : ''}`}
                                        className={cn(
                                            'min-w-0 flex-1',
                                            SEL_JAM[j.status] ?? 'bg-stone',
                                        )}
                                    />
                                ))}
                            </ul>
                            <p className="mm-muted mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[0.75rem] text-ink-muted">
                                <span>
                                    <span className="mr-1.5 inline-block size-2 bg-navy/80" />
                                    baik
                                </span>
                                <span>
                                    <span className="mr-1.5 inline-block size-2 bg-[#c9a227]" />
                                    waspada
                                </span>
                                <span>
                                    <span className="mr-1.5 inline-block size-2 bg-[#b42323]" />
                                    bahaya
                                </span>
                            </p>
                        </div>
                    )}

                    {terburuk.length > 0 && (
                        <ul className="flex flex-col gap-1.5">
                            {terburuk.map((i) => (
                                <li
                                    key={i.nama}
                                    className="flex gap-2.5 text-[0.9375rem] leading-[1.55] text-ink"
                                >
                                    <TriangleAlert
                                        className={cn(
                                            'mt-0.5 size-4 shrink-0',
                                            i.status === 'bahaya'
                                                ? 'text-[#9b1c1c]'
                                                : 'text-[#8a6a12]',
                                        )}
                                        aria-hidden="true"
                                    />
                                    <span>
                                        <strong className="font-semibold">
                                            {i.nama}
                                        </strong>
                                        {i.pesan ? `: ${i.pesan}` : ''}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    )}

                    {data.saran?.pulang_sebelum_label && (
                        <p className="flex gap-2.5 text-[0.9375rem] leading-[1.55] text-ink">
                            <Anchor
                                className="mt-0.5 size-4 shrink-0 text-steel"
                                aria-hidden="true"
                            />
                            Sebaiknya sudah pulang sebelum{' '}
                            {data.saran.pulang_sebelum_label}.
                        </p>
                    )}
                </div>
            )}
        </article>
    );
}

/* ------------------------------------------------------------------ */
/* Section                                                             */
/* ------------------------------------------------------------------ */

/** Info Pesisir di Beranda: status rob dan penilaian layak melaut, diambil langsung dari endpoint pesisir. */
export function InfoPesisir() {
    const bagian = useRef<HTMLElement>(null);
    const [terlihat, setTerlihat] = useState(false);

    // Data luar baru diambil saat bagian ini mendekati layar, supaya setiap kunjungan ke
    // Beranda tidak otomatis memanggil Open-Meteo dan BMKG lewat server desa.
    useEffect(() => {
        const el = bagian.current;

        if (!el || typeof IntersectionObserver === 'undefined') {
            setTerlihat(true);

            return;
        }

        const pengamat = new IntersectionObserver(
            ([entri]) => {
                if (entri.isIntersecting) {
                    setTerlihat(true);
                    pengamat.disconnect();
                }
            },
            { rootMargin: '400px 0px' },
        );

        pengamat.observe(el);

        return () => pengamat.disconnect();
    }, []);

    return (
        <section
            ref={bagian}
            id="info-pesisir"
            aria-labelledby="info-pesisir-title"
            className="relative overflow-hidden border-y border-stone bg-wash py-10 sm:py-14"
        >
            <CoastOrnament shape={6} corner="top-right" tone="wash" />
            <Container className="relative flex flex-col gap-8">
                <Reveal className="flex max-w-[44rem] flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-terra-deep uppercase">
                            Pesisir · nelayan dan warga
                        </p>
                        <span className="inline-flex items-center gap-2 border-[1.5px] border-navy bg-white px-3 py-1.5 text-[0.75rem] leading-none font-semibold text-navy">
                            <span
                                aria-hidden="true"
                                className="size-1.5 bg-navy"
                            />
                            Data langsung
                        </span>
                    </div>
                    <h2
                        id="info-pesisir-title"
                        className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.12] font-bold tracking-[-0.01em] text-balance text-navy"
                    >
                        Info pesisir hari ini
                    </h2>
                    <SandRule />
                    <p className="mm-muted text-[1.0625rem] leading-[1.65] text-ink-muted">
                        Cek pasang tinggi dan kondisi laut sebelum berangkat.
                        Keputusan akhir tetap pada nakhoda.
                    </p>
                </Reveal>

                <Reveal className="grid gap-6 lg:grid-cols-2">
                    {terlihat ? (
                        <>
                            <KartuRob />
                            <KartuMelaut />
                        </>
                    ) : (
                        <>
                            <div className="min-h-[24rem] border border-stone bg-white" />
                            <div className="min-h-[24rem] border border-stone bg-white" />
                        </>
                    )}
                </Reveal>

                <p className="mm-muted max-w-[50rem] text-[0.8125rem] leading-[1.6] text-ink-muted">
                    Sumber: BMKG dan Open-Meteo (CC BY 4.0). Ini perkiraan
                    model, tidak menggantikan peringatan resmi BMKG, BPBD, atau
                    syahbandar.
                </p>
            </Container>
        </section>
    );
}
