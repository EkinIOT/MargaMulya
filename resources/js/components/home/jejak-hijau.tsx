import { usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { jejakHijau } from '@/data/homepage';
import { pisahAgenda } from '@/lib/agenda';
import { cn } from '@/lib/utils';
import { Photo, PhotoCredit } from './photo';
import {
    AppLink,
    Container,
    CountUp,
    formatNumber,
    Reveal,
    SectionHeading,
} from './primitives';
import { CoastOrnament } from './ornaments';

const tanggal = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' });

/**
 * Akar mangrove dan garis air, digambar dengan garis tipis. Hanya hiasan:
 * akar tunjang melengkung dari lumpur dan akar napas yang mencuat tegak.
 */
function AkarMangrove({ className }: { className?: string }) {
    const tunjang = [
        'M60 220 C 50 150, 90 110, 150 70',
        'M60 220 C 90 160, 120 140, 150 70',
        'M330 220 C 310 140, 360 100, 420 56',
        'M330 220 C 370 150, 410 130, 420 56',
        'M640 220 C 620 160, 660 120, 720 84',
        'M640 220 C 680 170, 710 140, 720 84',
        'M980 220 C 960 140, 1010 100, 1080 60',
        'M980 220 C 1020 160, 1060 130, 1080 60',
        'M1280 220 C 1270 160, 1310 120, 1370 80',
        'M1280 220 C 1310 170, 1350 140, 1370 80',
    ];
    const napas = [180, 235, 500, 560, 800, 860, 1170, 1215, 1400];

    return (
        <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 1440 220"
            preserveAspectRatio="xMidYMax slice"
            className={cn(
                'pointer-events-none absolute inset-x-0 bottom-0 h-40 w-full select-none sm:h-52',
                className,
            )}
        >
            <g fill="none" stroke="#b9cfc3" strokeLinecap="round">
                <path
                    d="M0 205 C 200 196, 360 214, 560 205 C 760 196, 920 214, 1120 205 C 1260 198, 1360 208, 1440 203"
                    strokeWidth="1.25"
                    opacity="0.35"
                />
                {tunjang.map((d) => (
                    <path key={d} d={d} strokeWidth="1.5" opacity="0.22" />
                ))}
                {napas.map((x, i) => (
                    <path
                        key={x}
                        d={`M${x} 214 L${x} ${176 - (i % 3) * 14}`}
                        strokeWidth="2"
                        opacity="0.2"
                    />
                ))}
            </g>
        </svg>
    );
}

/* Matriks titik: 1 titik = 100 bibit, satu baris per aksi tanam */
const DOT_VALUE = 100;

type Batch = { id: string; label: string; value: number };

function SeedlingMatrix({ batches }: { batches: Batch[] }) {
    const reduce = useReducedMotion();
    const dotValue = DOT_VALUE;
    const tones = ['bg-eco-light', 'bg-eco-mist'];

    const container = {
        hidden: {},
        show: { transition: { staggerChildren: 0.05 } },
    };
    const dot = {
        hidden: { opacity: 0, scale: 0.4 },
        show: { opacity: 1, scale: 1, transition: { duration: 0.4 } },
    };

    return (
        <div>
            <div
                className="flex flex-col gap-5"
                role="img"
                aria-label={`${batches
                    .map(
                        (b) => `${formatNumber(b.value)} bibit pada ${b.label}`,
                    )
                    .join(', ')}. Satu titik mewakili ${dotValue} bibit.`}
            >
                {batches.map((batch, batchIndex) => (
                    <div
                        key={batch.id}
                        aria-hidden="true"
                        className="flex flex-wrap items-center gap-x-5 gap-y-2"
                    >
                        <motion.div
                            className="grid grid-cols-10 gap-3 sm:gap-3.5"
                            variants={container}
                            initial={reduce ? 'show' : 'hidden'}
                            whileInView="show"
                            viewport={{ once: true, amount: 0.8 }}
                        >
                            {Array.from({
                                length: Math.max(
                                    1,
                                    Math.round(batch.value / dotValue),
                                ),
                            }).map((_, i) => (
                                <motion.span
                                    key={i}
                                    variants={dot}
                                    className={cn(
                                        'block size-[1.125rem] rounded-full sm:size-5',
                                        tones[batchIndex % tones.length],
                                    )}
                                />
                            ))}
                        </motion.div>
                        <p className="mm-muted-dark text-[0.875rem] text-mist">
                            {batch.label} · {formatNumber(batch.value)} bibit
                        </p>
                    </div>
                ))}
            </div>
            <p className="mm-muted-dark mt-4 text-[0.8125rem] text-mist">
                1 titik = {dotValue} bibit
            </p>
        </div>
    );
}

/** Bagian Jejak Hijau. Semua angkanya dihitung dari agenda yang ditandai Jejak Hijau di CMS. */
export function JejakHijau() {
    const { agenda } = usePage().props;
    const kegiatan = agenda
        .filter((item) => item.greenTrail)
        .sort((a, b) => a.date.localeCompare(b.date));
    const { today } = pisahAgenda(agenda);
    const berlangsung = kegiatan.filter((item) => item.date < today);
    const batches: Batch[] = berlangsung
        .filter((item) => item.seedlings)
        .map((item) => ({
            id: item.id,
            label: item.date.slice(0, 4),
            value: item.seedlings ?? 0,
        }));
    const total = batches.reduce((sum, batch) => sum + batch.value, 0);
    const sumber = [
        ...new Set(
            berlangsung.flatMap((item) =>
                (item.source ?? '')
                    .split(',')
                    .map((bagian) => bagian.trim())
                    .filter(Boolean),
            ),
        ),
    ].join(', ');
    const foto =
        [...berlangsung].reverse().find((item) => item.image)?.image ??
        jejakHijau.fallbackImage;
    const berikutnya = kegiatan.filter((item) => item.date >= today);

    const tahun = [...new Set(berlangsung.map((i) => i.date.slice(0, 4)))];
    const jumlahKolom =
        kegiatan.length + (berikutnya.length === 0 ? 1 : 0) >= 3
            ? 'md:grid-cols-2 lg:grid-cols-3'
            : 'md:grid-cols-2';

    return (
        <section
            id="jejak-hijau"
            aria-labelledby="jejak-title"
            className="mm-dark relative overflow-hidden bg-navy pt-14 pb-28 text-white sm:pt-16 sm:pb-36"
        >
            <CoastOrnament shape={4} tone="dark" />
            <AkarMangrove />
            <Container className="relative">
                <Reveal>
                    <SectionHeading
                        id="jejak-title"
                        tone="dark"
                        eyebrow={jejakHijau.eyebrow}
                        title={
                            <>
                                {jejakHijau.titleLines[0]}{' '}
                                {jejakHijau.titleLines[1]}
                            </>
                        }
                        description={jejakHijau.description}
                    />
                </Reveal>

                {kegiatan.length === 0 ? (
                    <p className="mm-muted-dark mt-12 text-[1.0625rem] text-mist">
                        Belum ada kegiatan Jejak Hijau yang dicatat.
                    </p>
                ) : (
                    <>
                        <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-x-8">
                            <Reveal className="border border-white/15 bg-white/[0.08] p-6 sm:p-8 lg:col-span-6">
                                <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-sand uppercase">
                                    Tercatat di agenda desa
                                </p>
                                <p className="mt-3">
                                    <CountUp
                                        value={total}
                                        className="font-display text-[clamp(3.5rem,8vw,5.5rem)] leading-[0.9] font-bold tracking-[-0.03em] text-white"
                                    />
                                </p>
                                <p className="mt-3 font-display text-[1.375rem] leading-snug font-bold text-white sm:text-[1.75rem]">
                                    bibit mangrove ditanam
                                </p>

                                <dl className="mt-8 grid max-w-[32rem] grid-cols-2 gap-x-8 border-t border-line-dark pt-6">
                                    <div>
                                        <dt className="mm-muted-dark text-[0.8125rem] text-mist">
                                            Aksi penanaman tercatat
                                        </dt>
                                        <dd className="mt-1 font-display text-[2rem] leading-none font-bold text-white">
                                            {berlangsung.length}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="mm-muted-dark text-[0.8125rem] text-mist">
                                            Tahun kegiatan
                                        </dt>
                                        <dd className="mt-1 font-display text-[2rem] leading-none font-bold text-white">
                                            {tahun.length > 1
                                                ? `${tahun[0]}-${tahun[tahun.length - 1]}`
                                                : (tahun[0] ?? '-')}
                                        </dd>
                                    </div>
                                </dl>

                                {batches.length > 0 && (
                                    <div className="mt-8">
                                        <SeedlingMatrix batches={batches} />
                                    </div>
                                )}
                                {sumber && (
                                    <p className="mm-muted-dark mt-4 text-[0.75rem] text-sand">
                                        Sumber: {sumber}
                                    </p>
                                )}
                            </Reveal>

                            <Reveal
                                delay={120}
                                className="lg:col-span-6 lg:pl-8"
                            >
                                <div className="relative">
                                    <figure className="group">
                                        <Photo
                                            image={foto}
                                            sizes="(min-width: 1024px) 40vw, 100vw"
                                            zoom
                                            className="aspect-[4/5] rounded-lg bg-navy-deep sm:aspect-[5/6]"
                                        />
                                        <PhotoCredit
                                            image={foto}
                                            tone="dark"
                                            className="mt-3"
                                        />
                                    </figure>
                                </div>
                            </Reveal>
                        </div>

                        {/* Perjalanan penanaman */}
                        <Reveal className="mt-14 border-t border-line-dark pt-8 sm:mt-16">
                            <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-sand uppercase">
                                Perjalanan penanaman
                            </p>
                            <ol
                                className={cn(
                                    'mt-8 grid gap-x-8 gap-y-12',
                                    jumlahKolom,
                                )}
                            >
                                {kegiatan.map((entry) => {
                                    const akanDatang = entry.date >= today;

                                    return (
                                        <li
                                            key={entry.id}
                                            className="group border border-white/15 bg-white/[0.08] p-5"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span
                                                    aria-hidden="true"
                                                    className={cn(
                                                        'size-3.5 shrink-0 rounded-full',
                                                        akanDatang
                                                            ? 'border-2 border-dashed border-sand bg-navy'
                                                            : 'bg-sand',
                                                    )}
                                                />
                                                <span
                                                    aria-hidden="true"
                                                    className="h-px flex-1 bg-line-dark"
                                                />
                                            </div>
                                            {entry.image && (
                                                <figure className="mt-5">
                                                    <Photo
                                                        image={entry.image}
                                                        sizes="(min-width: 1024px) 30vw, (min-width: 768px) 46vw, 100vw"
                                                        zoom
                                                        className="aspect-[3/2] rounded-lg bg-navy-deep"
                                                    />
                                                    <figcaption>
                                                        <PhotoCredit
                                                            image={entry.image}
                                                            tone="dark"
                                                            className="mt-2"
                                                        />
                                                    </figcaption>
                                                </figure>
                                            )}
                                            <p className="mt-4 text-[0.875rem] font-semibold text-sand">
                                                {tanggal.format(
                                                    new Date(
                                                        `${entry.date}T12:00:00`,
                                                    ),
                                                )}
                                                {akanDatang && ' · Akan datang'}
                                            </p>
                                            <h3 className="mt-2 font-display text-[1.375rem] leading-snug font-bold text-white">
                                                {entry.title}
                                            </h3>
                                            {(entry.seedlings ||
                                                entry.result) && (
                                                <p className="mm-muted-dark mt-2 text-[1rem] leading-relaxed text-mist">
                                                    {entry.seedlings
                                                        ? `${entry.seedlings.toLocaleString('id-ID')} bibit ditanam. `
                                                        : ''}
                                                    {entry.result}
                                                </p>
                                            )}
                                            {entry.source && (
                                                <p className="mm-muted-dark mt-2 text-[0.75rem] text-sand">
                                                    Sumber: {entry.source}
                                                </p>
                                            )}
                                        </li>
                                    );
                                })}
                                {berikutnya.length === 0 && (
                                    <li className="border border-white/15 bg-white/[0.08] p-5">
                                        <div className="flex items-center gap-3">
                                            <span
                                                aria-hidden="true"
                                                className="size-3.5 shrink-0 rounded-full border-2 border-dashed border-sand bg-navy"
                                            />
                                            <span
                                                aria-hidden="true"
                                                className="h-px flex-1 border-t border-dashed border-line-dark"
                                            />
                                        </div>
                                        <p className="mt-5 text-[0.875rem] font-semibold text-sand">
                                            Jadwal menyusul
                                        </p>
                                        <h3 className="mt-2 font-display text-[1.375rem] leading-snug font-bold text-white">
                                            Aksi berikutnya
                                        </h3>
                                        <p className="mm-muted-dark mt-2 text-[1rem] leading-relaxed text-mist">
                                            Belum ada jadwal yang diumumkan.
                                        </p>
                                    </li>
                                )}
                            </ol>
                        </Reveal>

                        <Reveal className="mt-12">
                            <AppLink
                                href="/informasi-desa?tab=agenda"
                                className="inline-flex min-h-11 items-center gap-2 text-[1rem] font-semibold text-white underline decoration-[1.5px] underline-offset-4 hover:text-mist"
                            >
                                Lihat arsip kegiatan dan dokumentasi
                                <ArrowRight
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </AppLink>
                        </Reveal>
                    </>
                )}
            </Container>
        </section>
    );
}
