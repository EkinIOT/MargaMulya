import { Check, ExternalLink, MapPin } from 'lucide-react';
import { FotoCms, KreditFoto } from '@/components/potensi/foto';
import { tautanGoogleMaps } from '@/lib/peta';
import { pages } from '@/data/homepage';
import type { Destinasi } from '@/types/potensi';
import { ArusTengah, CoastOrnament } from './ornaments';
import {
    AppLink,
    buttonClass,
    Container,
    Reveal,
    SampleBadge,
} from './primitives';

const HREF = pages.wisata;

/** Kartu utama: foto besar dengan panel nama menimpa tepi bawahnya. */
function DestinasiUtama({ d }: { d: Destinasi }) {
    return (
        <Reveal as="article" className="group flex flex-col lg:col-span-7">
            <AppLink
                href={HREF}
                className="flex flex-col no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy"
            >
                <FotoCms
                    foto={d}
                    alt={d.name}
                    sizes="(min-width: 1024px) 58vw, 100vw"
                    zoom
                    showTag
                    className="aspect-[4/3] rounded-xl lg:aspect-[16/11]"
                />
                <div className="relative z-10 -mt-14 mr-4 ml-4 flex flex-col gap-2 rounded-xl bg-navy p-5 text-white sm:mr-auto sm:ml-6 sm:max-w-[30rem] sm:p-6">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <span className="text-[0.8125rem] font-semibold tracking-[0.12em] text-sand uppercase">
                            {d.category}
                        </span>
                        {d.isSample && (
                            <SampleBadge tone="dark">Data Contoh</SampleBadge>
                        )}
                    </div>
                    <h3 className="font-display text-[1.625rem] leading-[1.15] font-bold">
                        {d.name}
                    </h3>
                    <p className="mm-muted-dark text-[1rem] leading-relaxed text-mist-soft">
                        {d.summary}
                    </p>
                </div>
            </AppLink>
            <KreditFoto foto={d} className="mt-3" />
        </Reveal>
    );
}

/** Destinasi tambahan: foto di kiri, teks di kanan. */
function DestinasiKecil({ d }: { d: Destinasi }) {
    return (
        <Reveal as="li" className="group">
            <AppLink
                href={HREF}
                className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-4 rounded-xl border border-stone bg-white p-3 no-underline transition-shadow hover:shadow-md sm:grid-cols-[10rem_minmax(0,1fr)]"
            >
                <FotoCms
                    foto={d}
                    alt={d.name}
                    sizes="160px"
                    zoom
                    className="aspect-[4/3] rounded-lg"
                />
                <div className="flex min-w-0 flex-col gap-1">
                    <span className="text-[0.75rem] font-semibold tracking-[0.12em] text-steel uppercase">
                        {d.category}
                    </span>
                    <h3 className="font-display text-[1.1875rem] leading-snug font-bold text-navy">
                        {d.name}
                    </h3>
                    <p className="mm-muted line-clamp-2 text-[0.9375rem] leading-snug text-ink-muted">
                        {d.summary}
                    </p>
                </div>
            </AppLink>
        </Reveal>
    );
}

/** Panel samping bila hanya ada satu destinasi: isinya diambil dari data destinasi itu sendiri. */
function PanelInfo({ d, jumlah }: { d: Destinasi; jumlah: number }) {
    const ada = d.facilities.length > 0 || d.address || d.hours || d.ticket;

    return (
        <Reveal className="flex flex-col gap-5 rounded-xl bg-wash p-6 sm:p-8 lg:col-span-5">
            <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                Yang ada di sini
            </p>
            {ada ? (
                <ul className="flex flex-col gap-3 text-[1.0625rem] text-ink">
                    {d.address && (
                        <li className="flex items-start gap-2.5">
                            <MapPin
                                className="mt-1 size-4 shrink-0 text-steel"
                                aria-hidden="true"
                            />
                            {d.address}
                        </li>
                    )}
                    {d.hours && (
                        <li className="flex items-start gap-2.5">
                            <Check
                                className="mt-1 size-4 shrink-0 text-steel"
                                aria-hidden="true"
                            />
                            {d.hours}
                        </li>
                    )}
                    {d.ticket && (
                        <li className="flex items-start gap-2.5">
                            <Check
                                className="mt-1 size-4 shrink-0 text-steel"
                                aria-hidden="true"
                            />
                            {d.ticket}
                        </li>
                    )}
                    {d.facilities.map((f) => (
                        <li key={f} className="flex items-start gap-2.5">
                            <Check
                                className="mt-1 size-4 shrink-0 text-steel"
                                aria-hidden="true"
                            />
                            {f}
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="mm-muted text-[1rem] leading-relaxed text-ink-muted">
                    Fasilitas dan petunjuk arah akan ditambahkan setelah datanya
                    dikonfirmasi Pemerintah Desa.
                </p>
            )}
            <div className="mt-auto flex flex-col gap-2 border-t border-stone pt-5">
                <a
                    href={tautanGoogleMaps(d)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 text-[1rem] font-semibold text-navy underline decoration-[1.5px] underline-offset-[6px] hover:text-steel"
                >
                    Buka di Google Maps
                    <ExternalLink className="size-4" aria-hidden="true" />
                    <span className="sr-only">(membuka tab baru)</span>
                </a>
                {jumlah > 1 && (
                    <p className="mm-muted text-[0.875rem] text-ink-muted">
                        {jumlah} destinasi tersedia di halaman wisata.
                    </p>
                )}
            </div>
        </Reveal>
    );
}

export function WisataPreview({
    destinasi,
    jumlah,
}: {
    destinasi: Destinasi[];
    jumlah: number;
}) {
    const [utama, ...lain] = destinasi;

    return (
        <section
            id="wisata-preview"
            aria-labelledby="wisata-preview-title"
            className="relative overflow-hidden pb-10 sm:pb-14"
        >
            <CoastOrnament shape={1} size="lg" className="opacity-65" />
            <ArusTengah variant={3} posisi="atas" className="opacity-65" />
            <Container className="relative">
                <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-10">
                    <div className="flex flex-col gap-4 lg:col-span-8">
                        <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                            Jelajah desa
                        </p>
                        <h2
                            id="wisata-preview-title"
                            className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.12] font-bold tracking-[-0.01em] text-balance text-navy"
                        >
                            Wisata pesisir Marga Mulya
                        </h2>
                        <p className="mm-muted max-w-[38rem] text-[1.0625rem] leading-[1.65] text-ink-muted sm:text-[1.125rem]">
                            Lihat destinasi di peta, cek fasilitasnya, lalu buka
                            rutenya di Google Maps.
                        </p>
                    </div>
                    <div className="lg:col-span-4 lg:justify-self-end">
                        <AppLink
                            href={HREF}
                            className={buttonClass(
                                'primary',
                                'w-full lg:w-auto',
                            )}
                        >
                            Jelajahi wisata desa
                            <span aria-hidden="true">→</span>
                        </AppLink>
                    </div>
                </Reveal>

                {utama ? (
                    <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:items-start lg:gap-x-8">
                        <DestinasiUtama d={utama} />
                        {lain.length > 0 ? (
                            <ul className="flex flex-col gap-4 lg:col-span-5">
                                {lain.map((d) => (
                                    <DestinasiKecil key={d.id} d={d} />
                                ))}
                                {jumlah > destinasi.length && (
                                    <li className="mm-muted px-1 text-[0.9375rem] text-ink-muted">
                                        +{jumlah - destinasi.length} destinasi
                                        lainnya di halaman wisata
                                    </li>
                                )}
                            </ul>
                        ) : (
                            <PanelInfo d={utama} jumlah={jumlah} />
                        )}
                    </div>
                ) : (
                    <p className="mt-12 rounded-xl border border-dashed border-steel p-8 text-center text-[1.0625rem] text-ink">
                        Destinasi wisata muncul di sini setelah diisi lewat CMS.
                    </p>
                )}
            </Container>
        </section>
    );
}
