import {
    ChevronRight,
    Clock,
    ExternalLink,
    Footprints,
    MapPin,
    Route,
    Store,
    Ticket,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { SampleBadge, buttonClass } from '@/components/home/primitives';
import { adaTitik, tautanGoogleMaps } from '@/lib/peta';
import { cn } from '@/lib/utils';
import type { Destinasi } from '@/types/potensi';
import { FotoCms, KreditFoto } from './foto';
import { Lembar } from './lembar';

/* ------------------------------------------------------------------ */
/* Tombol Google Maps                                                  */
/* ------------------------------------------------------------------ */

export function TombolGoogleMaps({
    destinasi,
    className,
    teks = 'Buka di Google Maps',
}: {
    destinasi: Destinasi;
    className?: string;
    teks?: string;
}) {
    return (
        <a
            href={tautanGoogleMaps(destinasi)}
            target="_blank"
            rel="noopener noreferrer"
            className={className}
        >
            {teks}
            <ExternalLink className="size-4" aria-hidden="true" />
            <span className="sr-only">{destinasi.name} (membuka tab baru)</span>
        </a>
    );
}

/* ------------------------------------------------------------------ */
/* Panduan kunjungan: ringkas, hanya bagian yang datanya sudah diisi    */
/* ------------------------------------------------------------------ */

function Baris({
    ikon: Ikon,
    judul,
    children,
}: {
    ikon: typeof MapPin;
    judul: string;
    children: ReactNode;
}) {
    return (
        <div className="grid gap-x-4 gap-y-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[7.5rem_1fr]">
            <dt className="flex items-center gap-2 text-[0.75rem] font-semibold tracking-[0.08em] text-steel uppercase sm:items-start sm:pt-0.5">
                <Ikon className="size-4 shrink-0" aria-hidden="true" />
                {judul}
            </dt>
            <dd className="text-[0.9375rem] leading-[1.6] text-ink">
                {children}
            </dd>
        </div>
    );
}

function Label({ isi }: { isi: string[] }) {
    return (
        <ul className="flex flex-wrap gap-2">
            {isi.map((x) => (
                <li
                    key={x}
                    className="rounded-none border border-stone bg-white px-3 py-1 text-[0.875rem] leading-snug text-ink"
                >
                    {x}
                </li>
            ))}
        </ul>
    );
}

export function adaPanduan(d: Destinasi): boolean {
    return Boolean(
        d.address ||
        d.hours ||
        d.ticket ||
        d.facilities.length > 0 ||
        d.activities.length > 0 ||
        d.directions.length > 0,
    );
}

export function PanduanKunjungan({
    destinasi: d,
    className,
}: {
    destinasi: Destinasi;
    className?: string;
}) {
    if (!adaPanduan(d)) {
        return null;
    }

    return (
        <section
            aria-labelledby={`panduan-${d.id}`}
            className={cn(
                'rounded-lg border border-stone bg-wash/50 px-4 py-4 sm:px-5',
                className,
            )}
        >
            <h4
                id={`panduan-${d.id}`}
                className="mb-3 text-[0.8125rem] font-bold tracking-[0.1em] text-navy uppercase"
            >
                Panduan kunjungan
            </h4>
            <dl className="divide-y divide-stone">
                {d.address && (
                    <Baris ikon={MapPin} judul="Lokasi">
                        {d.address}
                    </Baris>
                )}
                {d.hours && (
                    <Baris ikon={Clock} judul="Jam buka">
                        {d.hours}
                    </Baris>
                )}
                {d.ticket && (
                    <Baris ikon={Ticket} judul="Tiket">
                        {d.ticket}
                    </Baris>
                )}
                {d.facilities.length > 0 && (
                    <Baris ikon={Store} judul="Fasilitas">
                        <Label isi={d.facilities} />
                    </Baris>
                )}
                {d.activities.length > 0 && (
                    <Baris ikon={Footprints} judul="Aktivitas">
                        <Label isi={d.activities} />
                    </Baris>
                )}
                {d.directions.length > 0 && (
                    <Baris ikon={Route} judul="Arah">
                        <div className="flex flex-col gap-1.5">
                            {d.directions.map((p) => (
                                <p key={p.slice(0, 40)}>{p}</p>
                            ))}
                        </div>
                    </Baris>
                )}
            </dl>
            {d.isSample && (
                <p className="mm-muted mt-3 border-t border-stone pt-3 text-[0.8125rem] leading-relaxed text-ink-muted">
                    Informasi kunjungan ini data contoh dan belum dikonfirmasi
                    Pemerintah Desa.
                </p>
            )}
        </section>
    );
}

/* ------------------------------------------------------------------ */
/* Satu destinasi: foto besar, cerita, lalu panduan kunjungan           */
/* ------------------------------------------------------------------ */

export function BlokDestinasi({
    destinasi: d,
    nomor,
    balik = false,
    onLihatPeta,
}: {
    destinasi: Destinasi;
    /** Nomor penanda di peta. Null bila destinasi belum punya titik. */
    nomor: number | null;
    /** Foto di kanan pada layar lebar. */
    balik?: boolean;
    onLihatPeta: (id: number) => void;
}) {
    const titik = adaTitik(d);

    return (
        <article
            id={`destinasi-${d.id}`}
            aria-labelledby={`destinasi-judul-${d.id}`}
            className="scroll-mt-28"
        >
            <div className="grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-x-12">
                <figure
                    className={cn(
                        'group flex flex-col lg:col-span-7 lg:self-stretch',
                        balik && 'lg:order-2',
                    )}
                >
                    <div className="relative lg:flex-1">
                        <FotoCms
                            foto={d}
                            alt={d.name}
                            sizes="(min-width: 1024px) 58vw, 100vw"
                            zoom
                            showTag
                            tagPosition="bottom-left"
                            className="aspect-[4/3] rounded-xl lg:aspect-auto lg:h-full lg:min-h-[26rem]"
                        />
                        {nomor !== null && (
                            <span
                                aria-hidden="true"
                                className="absolute top-4 left-4 flex size-10 items-center justify-center rounded-full border-[3px] border-white bg-navy font-display text-[1rem] font-bold text-white"
                            >
                                {nomor}
                            </span>
                        )}
                    </div>
                    <figcaption className="mt-3">
                        <KreditFoto foto={d} />
                    </figcaption>
                </figure>

                <div
                    className={cn(
                        'flex flex-col gap-5 lg:col-span-5',
                        balik && 'lg:order-1',
                    )}
                >
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <span className="text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                            {d.category}
                        </span>
                        {d.isSample && <SampleBadge />}
                    </div>
                    <h3
                        id={`destinasi-judul-${d.id}`}
                        className="font-display text-[clamp(1.875rem,3.4vw,2.5rem)] leading-[1.08] font-bold tracking-[-0.015em] text-balance text-navy"
                    >
                        {d.name}
                    </h3>
                    <p className="text-[1.1875rem] leading-[1.6] font-medium text-navy">
                        {d.summary}
                    </p>
                    {d.paragraphs.map((p) => (
                        <p
                            key={p.slice(0, 40)}
                            className="text-[1.0625rem] leading-[1.75] text-ink"
                        >
                            {p}
                        </p>
                    ))}

                    <PanduanKunjungan destinasi={d} />

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                        {titik && (
                            <button
                                type="button"
                                onClick={() => onLihatPeta(d.id)}
                                className={buttonClass('primary')}
                            >
                                <MapPin className="size-4" aria-hidden="true" />
                                Lihat di peta
                            </button>
                        )}
                        <TombolGoogleMaps
                            destinasi={d}
                            teks={
                                titik
                                    ? 'Buka di Google Maps'
                                    : 'Cari di Google Maps'
                            }
                            className={buttonClass(titik ? 'outline' : 'navy')}
                        />
                    </div>
                </div>
            </div>
        </article>
    );
}

/* ------------------------------------------------------------------ */
/* Kartu destinasi untuk 2 destinasi atau lebih                         */
/* ------------------------------------------------------------------ */

export function KartuDestinasi({
    destinasi: d,
    nomor,
    onBuka,
    onLihatPeta,
}: {
    destinasi: Destinasi;
    nomor: number | null;
    onBuka: (d: Destinasi) => void;
    onLihatPeta: (id: number) => void;
}) {
    const titik = adaTitik(d);

    return (
        <article
            id={`destinasi-${d.id}`}
            className="group relative flex h-full scroll-mt-28 flex-col overflow-hidden rounded-xl border border-stone bg-white transition-shadow duration-200 focus-within:shadow-md hover:shadow-md"
        >
            <div className="relative">
                <FotoCms
                    foto={d}
                    alt={d.name}
                    sizes="(min-width: 1024px) 380px, (min-width: 640px) 46vw, 100vw"
                    zoom
                    showTag
                    tagPosition="bottom-left"
                    className="aspect-[4/3]"
                />
                {nomor !== null && (
                    <span
                        aria-hidden="true"
                        className="absolute top-3 left-3 flex size-9 items-center justify-center rounded-full border-[3px] border-white bg-navy font-display text-[0.9375rem] font-bold text-white"
                    >
                        {nomor}
                    </span>
                )}
            </div>

            <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
                <div className="flex flex-col gap-1.5">
                    <p className="text-[0.75rem] font-semibold tracking-[0.1em] text-steel uppercase">
                        {d.category}
                    </p>
                    <h3 className="font-display text-[1.375rem] leading-snug font-bold text-navy">
                        <button
                            type="button"
                            onClick={() => onBuka(d)}
                            aria-label={`Lihat detail ${d.name}`}
                            className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                        >
                            {d.name}
                        </button>
                    </h3>
                </div>

                <p className="mm-muted line-clamp-3 text-[0.9375rem] leading-relaxed text-ink-muted">
                    {d.summary}
                </p>

                {(d.hours || d.ticket) && (
                    <ul className="flex flex-col gap-1 text-[0.875rem] text-ink">
                        {d.hours && (
                            <li className="flex items-start gap-2">
                                <Clock
                                    className="mt-0.5 size-4 shrink-0 text-steel"
                                    aria-hidden="true"
                                />
                                {d.hours}
                            </li>
                        )}
                        {d.ticket && (
                            <li className="flex items-start gap-2">
                                <Ticket
                                    className="mt-0.5 size-4 shrink-0 text-steel"
                                    aria-hidden="true"
                                />
                                {d.ticket}
                            </li>
                        )}
                    </ul>
                )}

                <div className="relative z-10 mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-2">
                    <span
                        aria-hidden="true"
                        className="inline-flex items-center gap-1 text-[0.875rem] font-semibold text-navy"
                    >
                        Lihat detail
                        <ChevronRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                    {titik && (
                        <button
                            type="button"
                            onClick={() => onLihatPeta(d.id)}
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-[0.875rem] font-semibold text-navy underline-offset-4 hover:underline"
                        >
                            <MapPin className="size-4" aria-hidden="true" />
                            Lihat di peta
                            <span className="sr-only">: {d.name}</span>
                        </button>
                    )}
                </div>
            </div>
        </article>
    );
}

/* ------------------------------------------------------------------ */
/* Detail destinasi dalam jendela                                       */
/* ------------------------------------------------------------------ */

export function DetailDestinasi({
    destinasi: d,
    nomor,
    onTutup,
    onLihatPeta,
}: {
    destinasi: Destinasi | null;
    nomor: number | null;
    onTutup: () => void;
    onLihatPeta: (id: number) => void;
}) {
    const titik = d ? adaTitik(d) : false;

    return (
        <Lembar
            open={d !== null}
            onClose={onTutup}
            judul={d?.name ?? 'Detail destinasi'}
            deskripsi="Detail destinasi, panduan kunjungan, dan tautan lokasi."
        >
            {d && (
                <div className="flex flex-col">
                    <figure className="bg-wash">
                        <div className="relative">
                            <FotoCms
                                foto={d}
                                alt={d.name}
                                sizes="(min-width: 960px) 960px, 100vw"
                                showTag
                                className="aspect-[16/9] sm:aspect-[2/1]"
                            />
                            {nomor !== null && (
                                <span
                                    aria-hidden="true"
                                    className="absolute top-4 left-4 flex size-10 items-center justify-center rounded-full border-[3px] border-white bg-navy font-display text-[1rem] font-bold text-white"
                                >
                                    {nomor}
                                </span>
                            )}
                        </div>
                        <figcaption className="px-5 py-3 sm:px-8">
                            <KreditFoto foto={d} />
                        </figcaption>
                    </figure>

                    <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-12 lg:gap-x-10">
                        <div className="flex flex-col gap-4 lg:col-span-7">
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                <span className="text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                                    {d.category}
                                </span>
                                {d.isSample && <SampleBadge />}
                            </div>
                            <h2
                                aria-hidden="true"
                                className="font-display text-[1.875rem] leading-[1.1] font-bold text-balance text-navy"
                            >
                                {d.name}
                            </h2>
                            <p className="text-[1.0625rem] leading-[1.6] font-medium text-navy">
                                {d.summary}
                            </p>
                            {d.paragraphs.map((p) => (
                                <p
                                    key={p.slice(0, 40)}
                                    className="text-[1rem] leading-[1.7] text-ink"
                                >
                                    {p}
                                </p>
                            ))}
                            <div className="flex flex-wrap items-center gap-3 pt-1">
                                {titik && (
                                    <button
                                        type="button"
                                        onClick={() => onLihatPeta(d.id)}
                                        className={buttonClass('primary')}
                                    >
                                        <MapPin
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        Lihat di peta
                                    </button>
                                )}
                                <TombolGoogleMaps
                                    destinasi={d}
                                    teks={
                                        titik
                                            ? 'Buka di Google Maps'
                                            : 'Cari di Google Maps'
                                    }
                                    className={buttonClass(
                                        titik ? 'outline' : 'primary',
                                    )}
                                />
                            </div>
                        </div>
                        {adaPanduan(d) && (
                            <div className="lg:col-span-5">
                                <PanduanKunjungan destinasi={d} />
                            </div>
                        )}
                    </div>
                </div>
            )}
        </Lembar>
    );
}
