import {
    Check,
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
/* Panduan kunjungan: hanya bagian yang datanya sudah diisi            */
/* ------------------------------------------------------------------ */

function Butir({
    ikon: Ikon,
    judul,
    children,
}: {
    ikon: typeof MapPin;
    judul: string;
    children: ReactNode;
}) {
    return (
        <div className="flex flex-col gap-2.5">
            <dt className="flex items-center gap-2.5 text-[0.8125rem] font-semibold tracking-[0.1em] text-steel uppercase">
                <Ikon className="size-4" aria-hidden="true" />
                {judul}
            </dt>
            <dd className="text-[1rem] leading-[1.65] text-ink">{children}</dd>
        </div>
    );
}

function DaftarCentang({ isi }: { isi: string[] }) {
    return (
        <ul className="flex flex-col gap-1.5">
            {isi.map((x) => (
                <li key={x} className="flex items-start gap-2.5">
                    <Check
                        className="mt-[0.3rem] size-4 shrink-0 text-steel"
                        aria-hidden="true"
                    />
                    {x}
                </li>
            ))}
        </ul>
    );
}

export function PanduanKunjungan({ destinasi: d }: { destinasi: Destinasi }) {
    const ada =
        d.address ||
        d.hours ||
        d.ticket ||
        d.facilities.length > 0 ||
        d.activities.length > 0 ||
        d.directions.length > 0;

    if (!ada) {
        return null;
    }

    return (
        <section
            aria-labelledby={`panduan-${d.id}`}
            className="rounded-xl border border-stone bg-white p-6 sm:p-8"
        >
            <h4
                id={`panduan-${d.id}`}
                className="mb-6 font-display text-[1.25rem] font-bold text-navy"
            >
                Panduan kunjungan
            </h4>
            <dl className="grid [grid-template-columns:repeat(auto-fit,minmax(15rem,1fr))] gap-x-10 gap-y-7">
                {d.address && (
                    <Butir ikon={MapPin} judul="Lokasi">
                        {d.address}
                    </Butir>
                )}
                {d.hours && (
                    <Butir ikon={Clock} judul="Jam buka">
                        {d.hours}
                    </Butir>
                )}
                {d.ticket && (
                    <Butir ikon={Ticket} judul="Tiket masuk">
                        {d.ticket}
                    </Butir>
                )}
                {d.facilities.length > 0 && (
                    <Butir ikon={Store} judul="Fasilitas">
                        <DaftarCentang isi={d.facilities} />
                    </Butir>
                )}
                {d.activities.length > 0 && (
                    <Butir ikon={Footprints} judul="Aktivitas">
                        <DaftarCentang isi={d.activities} />
                    </Butir>
                )}
                {d.directions.length > 0 && (
                    <Butir ikon={Route} judul="Petunjuk arah">
                        <div className="flex flex-col gap-2">
                            {d.directions.map((p) => (
                                <p key={p.slice(0, 40)}>{p}</p>
                            ))}
                        </div>
                    </Butir>
                )}
            </dl>
        </section>
    );
}

/* ------------------------------------------------------------------ */
/* Satu destinasi: foto besar, cerita, lalu panduan kunjungan           */
/* ------------------------------------------------------------------ */

export function BlokDestinasi({
    destinasi: d,
    nomor,
    balik,
    onLihatPeta,
}: {
    destinasi: Destinasi;
    /** Nomor penanda di peta. Null bila destinasi belum punya titik. */
    nomor: number | null;
    /** Foto di kanan pada layar lebar, supaya beberapa destinasi bergantian. */
    balik: boolean;
    onLihatPeta: (id: number) => void;
}) {
    const titik = adaTitik(d);

    return (
        <article
            id={`destinasi-${d.id}`}
            aria-labelledby={`destinasi-judul-${d.id}`}
            className="scroll-mt-28"
        >
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-x-12">
                <figure
                    className={cn('group lg:col-span-7', balik && 'lg:order-2')}
                >
                    <div className="relative">
                        <FotoCms
                            foto={d}
                            alt={d.name}
                            sizes="(min-width: 1024px) 58vw, 100vw"
                            zoom
                            showTag
                            tagPosition="bottom-left"
                            className="aspect-[4/3] rounded-xl lg:aspect-[3/2]"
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

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                        {titik && (
                            <button
                                type="button"
                                onClick={() => onLihatPeta(d.id)}
                                className={buttonClass('navy')}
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

            <div className="mt-10">
                <PanduanKunjungan destinasi={d} />
            </div>
        </article>
    );
}
