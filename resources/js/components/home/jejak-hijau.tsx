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
import { Contour, Mangrove } from './ornaments';

const tanggal = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' });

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

    return (
        <section
            id="jejak-hijau"
            aria-labelledby="jejak-title"
            className="mm-dark relative overflow-hidden bg-navy py-24 text-white sm:py-32 lg:py-36"
        >
            <Contour tone="dark" className="h-64" />
            <Mangrove tone="dark" />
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
                        {/* Angka mangrove dan foto */}
                        <div className="mt-12 grid gap-14 lg:mt-14 lg:grid-cols-12 lg:items-center lg:gap-x-6">
                            <Reveal className="lg:col-span-6">
                                <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                                    <CountUp
                                        value={total}
                                        className="font-display text-[clamp(3rem,6vw,4.5rem)] leading-none font-bold tracking-[-0.01em] text-white"
                                    />
                                    <span className="text-[1.125rem] font-semibold text-white sm:text-[1.25rem]">
                                        bibit mangrove ditanam
                                    </span>
                                </p>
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
                                as="figure"
                                delay={120}
                                className="group lg:col-span-5 lg:col-start-8"
                            >
                                <Photo
                                    image={foto}
                                    sizes="(min-width: 1024px) 42vw, 100vw"
                                    zoom
                                    className="aspect-[4/3] rounded-lg bg-navy-deep lg:aspect-[5/4]"
                                />
                                <PhotoCredit
                                    image={foto}
                                    tone="dark"
                                    className="mt-3"
                                />
                            </Reveal>
                        </div>

                        {/* Perjalanan penanaman */}
                        <Reveal className="mt-14 border-t border-line-dark pt-10 sm:mt-16">
                            <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-sand uppercase">
                                Perjalanan penanaman
                            </p>
                            <ol className="relative mt-10 grid gap-10 md:grid-cols-3 md:gap-12">
                                <span
                                    aria-hidden="true"
                                    className="absolute top-[0.4375rem] right-0 left-0 hidden h-px bg-line-dark md:block"
                                />
                                <span
                                    aria-hidden="true"
                                    className="absolute top-0 bottom-0 left-[0.4375rem] w-px bg-line-dark md:hidden"
                                />
                                {kegiatan.map((entry) => (
                                    <li
                                        key={entry.id}
                                        className="relative pl-9 md:pt-9 md:pl-0"
                                    >
                                        <span
                                            aria-hidden="true"
                                            className={cn(
                                                'absolute top-1 left-0 size-3.5 rounded-full md:top-0',
                                                entry.date >= today
                                                    ? 'border-2 border-dashed border-sand bg-navy'
                                                    : 'bg-sand',
                                            )}
                                        />
                                        <p className="text-[0.875rem] font-semibold text-sand">
                                            {tanggal.format(
                                                new Date(
                                                    `${entry.date}T12:00:00`,
                                                ),
                                            )}
                                        </p>
                                        <h3 className="mt-2 font-display text-[1.375rem] leading-snug font-bold text-white">
                                            {entry.title}
                                        </h3>
                                        {(entry.seedlings || entry.result) && (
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
                                ))}
                                {berikutnya.length === 0 && (
                                    <li className="relative pl-9 md:pt-9 md:pl-0">
                                        <span
                                            aria-hidden="true"
                                            className="absolute top-1 left-0 size-3.5 rounded-full border-2 border-dashed border-sand bg-navy md:top-0"
                                        />
                                        <p className="text-[0.875rem] font-semibold text-sand">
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

                        <Reveal className="mt-10">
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
