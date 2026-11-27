import {
    Check,
    Clock,
    ExternalLink,
    MapPin,
    MapPinOff,
    Navigation,
    Ticket,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { SampleBadge } from '@/components/home/primitives';
import { adaTitik, tautanGoogleMaps, tautanRute } from '@/lib/peta';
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

/** Satu baris fakta singkat: ikon dan teks. Tidak dirender bila isinya kosong. */
function Fakta({
    ikon: Ikon,
    children,
    className,
}: {
    ikon: typeof MapPin;
    children: ReactNode;
    className?: string;
}) {
    return (
        <li className={cn('flex items-start gap-2.5', className)}>
            <Ikon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{children}</span>
        </li>
    );
}

/* ------------------------------------------------------------------ */
/* Kartu destinasi (latar gelap, dipakai di penjelajah)                */
/* ------------------------------------------------------------------ */

export function KartuDestinasi({
    destinasi,
    nomor,
    aktif,
    onPilih,
    onBuka,
}: {
    destinasi: Destinasi;
    /** Nomor penanda di peta. Null bila destinasi belum punya titik. */
    nomor: number | null;
    aktif: boolean;
    onPilih: (id: number) => void;
    onBuka: (destinasi: Destinasi) => void;
}) {
    const titik = adaTitik(destinasi);
    const fakta = [
        destinasi.address && { ikon: MapPin, teks: destinasi.address },
        destinasi.hours && { ikon: Clock, teks: destinasi.hours },
        destinasi.ticket && { ikon: Ticket, teks: destinasi.ticket },
    ].filter(Boolean) as { ikon: typeof MapPin; teks: string }[];

    return (
        <article
            id={`destinasi-${destinasi.id}`}
            onClick={() => titik && onPilih(destinasi.id)}
            className={cn(
                'group overflow-hidden rounded-xl bg-navy text-white ring-2 transition-shadow',
                aktif ? 'ring-sand' : 'ring-white/10 hover:ring-white/30',
                titik && 'cursor-pointer',
            )}
        >
            <div className="relative">
                <FotoCms
                    foto={destinasi}
                    alt={destinasi.name}
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    zoom
                    showTag
                    tagPosition="bottom-left"
                    className="aspect-[16/10]"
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

            <div className="flex flex-col gap-4 p-5 sm:p-6">
                <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <span className="text-[0.8125rem] font-semibold tracking-[0.12em] text-sand uppercase">
                            {destinasi.category}
                        </span>
                        {destinasi.isSample && (
                            <SampleBadge tone="dark">Data Contoh</SampleBadge>
                        )}
                    </div>
                    <h3 className="font-display text-[1.5rem] leading-[1.15] font-bold">
                        {destinasi.name}
                    </h3>
                    <p className="mm-muted-dark text-[1rem] leading-relaxed text-mist-soft">
                        {destinasi.summary}
                    </p>
                </div>

                {fakta.length > 0 && (
                    <ul className="mm-muted-dark flex flex-col gap-1.5 text-[0.9375rem] text-mist-soft">
                        {fakta.map((f) => (
                            <Fakta key={f.teks} ikon={f.ikon}>
                                {f.teks}
                            </Fakta>
                        ))}
                    </ul>
                )}

                {destinasi.facilities.length > 0 && (
                    <ul aria-label="Fasilitas" className="flex flex-wrap gap-2">
                        {destinasi.facilities.slice(0, 4).map((f) => (
                            <li
                                key={f}
                                className="rounded-full border border-white/30 px-3 py-1.5 text-[0.8125rem] leading-none"
                            >
                                {f}
                            </li>
                        ))}
                        {destinasi.facilities.length > 4 && (
                            <li className="px-1 py-1.5 text-[0.8125rem] leading-none text-mist-soft">
                                +{destinasi.facilities.length - 4}
                            </li>
                        )}
                    </ul>
                )}

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            onBuka(destinasi);
                        }}
                        className="inline-flex min-h-11 items-center justify-center rounded-lg bg-cream px-5 text-[0.9375rem] font-semibold text-navy transition-colors hover:bg-white"
                    >
                        Lihat detail
                    </button>
                    {titik ? (
                        <button
                            type="button"
                            aria-pressed={aktif}
                            onClick={(e) => {
                                e.stopPropagation();
                                onPilih(destinasi.id);
                            }}
                            className={cn(
                                'inline-flex min-h-11 items-center gap-2 rounded-lg border-[1.5px] px-5 text-[0.9375rem] font-semibold transition-colors',
                                aktif
                                    ? 'border-sand bg-sand text-navy-deep'
                                    : 'border-white text-white hover:bg-white hover:text-navy',
                            )}
                        >
                            <MapPin className="size-4" aria-hidden="true" />
                            {aktif ? 'Di peta' : 'Lihat di peta'}
                        </button>
                    ) : (
                        <TombolGoogleMaps
                            destinasi={destinasi}
                            teks="Cari di Google Maps"
                            className="inline-flex min-h-11 items-center gap-2 rounded-lg border-[1.5px] border-white px-5 text-[0.9375rem] font-semibold text-white no-underline transition-colors hover:bg-white hover:text-navy"
                        />
                    )}
                </div>

                {!titik && (
                    <p className="mm-muted-dark flex items-center gap-2 text-[0.8125rem] text-mist-soft">
                        <MapPinOff
                            className="size-4 shrink-0"
                            aria-hidden="true"
                        />
                        Titik lokasi belum ditandai di peta desa.
                    </p>
                )}
            </div>
        </article>
    );
}

/* ------------------------------------------------------------------ */
/* Detail destinasi                                                    */
/* ------------------------------------------------------------------ */

function DaftarCentang({ judul, isi }: { judul: string; isi: string[] }) {
    if (isi.length === 0) {
        return null;
    }

    return (
        <section className="flex flex-col gap-3">
            <h3 className="font-display text-[1.125rem] font-bold text-navy">
                {judul}
            </h3>
            <ul className="flex flex-col gap-2 text-[1rem] text-ink">
                {isi.map((x) => (
                    <li key={x} className="flex items-start gap-2.5">
                        <Check
                            className="mt-1 size-4 shrink-0 text-steel"
                            aria-hidden="true"
                        />
                        {x}
                    </li>
                ))}
            </ul>
        </section>
    );
}

export function DetailDestinasi({
    destinasi,
    onTutup,
}: {
    destinasi: Destinasi | null;
    onTutup: () => void;
}) {
    const rute = destinasi ? tautanRute(destinasi) : null;
    const tanpaInfo =
        destinasi !== null &&
        destinasi.facilities.length === 0 &&
        destinasi.activities.length === 0 &&
        destinasi.directions.length === 0 &&
        !destinasi.hours &&
        !destinasi.ticket &&
        !destinasi.address;

    return (
        <Lembar
            open={destinasi !== null}
            onClose={onTutup}
            judul={destinasi?.name ?? 'Detail destinasi'}
            deskripsi="Deskripsi, fasilitas, aktivitas, dan petunjuk arah destinasi wisata."
            className="sm:w-[min(64rem,calc(100%-3rem))]"
        >
            {destinasi && (
                <div>
                    <figure>
                        <FotoCms
                            foto={destinasi}
                            alt={destinasi.name}
                            sizes="(min-width: 1024px) 1024px, 100vw"
                            showTag
                            className="aspect-[16/9] sm:aspect-[3/1]"
                        />
                        <figcaption className="bg-wash px-6 py-2.5 sm:px-10">
                            <KreditFoto foto={destinasi} />
                        </figcaption>
                    </figure>

                    <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:gap-x-12">
                        <div className="flex flex-col gap-5 lg:col-span-7">
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                <span className="text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                                    {destinasi.category}
                                </span>
                                {destinasi.isSample && <SampleBadge />}
                            </div>
                            <h2
                                aria-hidden="true"
                                className="font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.1] font-bold text-navy"
                            >
                                {destinasi.name}
                            </h2>
                            <p className="text-[1.1875rem] leading-[1.6] font-medium text-navy">
                                {destinasi.summary}
                            </p>
                            {destinasi.paragraphs.map((p) => (
                                <p
                                    key={p.slice(0, 40)}
                                    className="text-[1.0625rem] leading-[1.75] text-ink"
                                >
                                    {p}
                                </p>
                            ))}

                            {destinasi.directions.length > 0 && (
                                <section className="flex flex-col gap-3 border-t border-stone pt-6">
                                    <h3 className="font-display text-[1.125rem] font-bold text-navy">
                                        Petunjuk arah
                                    </h3>
                                    {destinasi.directions.map((p) => (
                                        <p
                                            key={p.slice(0, 40)}
                                            className="text-[1.0625rem] leading-[1.7] text-ink"
                                        >
                                            {p}
                                        </p>
                                    ))}
                                </section>
                            )}
                        </div>

                        <aside className="flex flex-col gap-6 lg:col-span-5">
                            {(destinasi.address ||
                                destinasi.hours ||
                                destinasi.ticket) && (
                                <ul className="flex flex-col gap-3 rounded-xl border border-stone bg-white p-5 text-[1rem] text-ink">
                                    {destinasi.address && (
                                        <Fakta ikon={MapPin}>
                                            {destinasi.address}
                                        </Fakta>
                                    )}
                                    {destinasi.hours && (
                                        <Fakta ikon={Clock}>
                                            {destinasi.hours}
                                        </Fakta>
                                    )}
                                    {destinasi.ticket && (
                                        <Fakta ikon={Ticket}>
                                            {destinasi.ticket}
                                        </Fakta>
                                    )}
                                </ul>
                            )}

                            <DaftarCentang
                                judul="Fasilitas"
                                isi={destinasi.facilities}
                            />
                            <DaftarCentang
                                judul="Aktivitas"
                                isi={destinasi.activities}
                            />

                            {tanpaInfo && (
                                <p className="mm-muted rounded-xl border border-dashed border-steel p-5 text-[0.9375rem] leading-relaxed text-ink-muted">
                                    Fasilitas, jam buka, dan petunjuk arah
                                    destinasi ini belum diisi. Informasi
                                    ditambahkan setelah Pemerintah Desa
                                    mengonfirmasinya.
                                </p>
                            )}

                            <div className="flex flex-col gap-3">
                                <TombolGoogleMaps
                                    destinasi={destinasi}
                                    className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg bg-navy px-6 text-[0.9375rem] font-semibold text-white no-underline transition-colors hover:bg-navy-deep"
                                />
                                {rute && (
                                    <a
                                        href={rute}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg border-[1.5px] border-navy px-6 text-[0.9375rem] font-semibold text-navy no-underline transition-colors hover:bg-navy hover:text-white"
                                    >
                                        <Navigation
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        Petunjuk rute
                                        <span className="sr-only">
                                            (membuka tab baru)
                                        </span>
                                    </a>
                                )}
                            </div>
                        </aside>
                    </div>
                </div>
            )}
        </Lembar>
    );
}
