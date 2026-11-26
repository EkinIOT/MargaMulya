import { motion, useReducedMotion } from 'motion/react';
import { Plus } from 'lucide-react';
import { useId, useState } from 'react';
import { jejakHijau } from '@/data/homepage';
import { cn } from '@/lib/utils';
import { Photo, PhotoCredit } from './photo';
import {
    Container,
    CountUp,
    formatNumber,
    formatRupiah,
    Reveal,
    SampleBadge,
    SectionHeading,
} from './primitives';
import { Contour, Mangrove } from './ornaments';

/* Matriks titik: 1 titik = 100 bibit, satu baris per aksi tanam */
function SeedlingMatrix() {
    const reduce = useReducedMotion();
    const { batches, dotValue } = jejakHijau.mangrove;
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
                                length: batch.value / dotValue,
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

/* Kalkulator sederhana nilai setoran Bank Sampah dengan harga contoh */
function WasteCalculator() {
    const { samplePrices } = jejakHijau.bankSampah;
    const [type, setType] = useState(samplePrices[0].id);
    const [kg, setKg] = useState('5');
    const fieldId = useId();

    const price =
        samplePrices.find((item) => item.id === type)?.pricePerKg ?? 0;
    const weight = Math.min(
        1000,
        Math.max(0, Number.parseFloat(kg.replace(',', '.')) || 0),
    );
    const total = Math.round(price * weight);

    return (
        <form
            className="flex flex-col gap-4"
            onSubmit={(event) => event.preventDefault()}
            aria-labelledby={`${fieldId}-judul`}
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h4
                    id={`${fieldId}-judul`}
                    className="font-display text-[1.0625rem] font-semibold text-white"
                >
                    Hitung nilai setoranmu
                </h4>
                <SampleBadge tone="dark">Harga contoh</SampleBadge>
            </div>

            <div className="grid grid-cols-[1fr_6.5rem] gap-3">
                <label className="flex min-w-0 flex-col gap-1.5 text-[0.8125rem] text-mist">
                    Jenis sampah
                    <select
                        value={type}
                        onChange={(event) => setType(event.target.value)}
                        className="min-h-12 w-full min-w-0 rounded-lg border border-white/30 bg-navy-deep px-3 text-[0.9375rem] text-white"
                    >
                        {samplePrices.map((item) => (
                            <option key={item.id} value={item.id}>
                                {item.label} ({formatRupiah(item.pricePerKg)}
                                /kg)
                            </option>
                        ))}
                    </select>
                </label>
                <label className="flex min-w-0 flex-col gap-1.5 text-[0.8125rem] text-mist">
                    Berat (kg)
                    <input
                        type="text"
                        inputMode="decimal"
                        pattern="[0-9]*[.,]?[0-9]*"
                        maxLength={6}
                        value={kg}
                        onChange={(event) => setKg(event.target.value)}
                        className="min-h-12 w-full min-w-0 rounded-lg border border-white/30 bg-navy-deep px-3 text-[0.9375rem] text-white tabular-nums"
                    />
                </label>
            </div>

            <p
                className="border-t border-white/15 pt-4 text-[0.875rem] text-mist"
                aria-live="polite"
            >
                Perkiraan nilai
                <output className="mt-1 block font-display text-[2rem] leading-none font-bold tracking-[-0.01em] text-white tabular-nums">
                    {formatRupiah(total)}
                </output>
            </p>
        </form>
    );
}

export function JejakHijau({ page = false }: { page?: boolean }) {
    const { mangrove, documentation, timeline, bankSampah } = jejakHijau;

    return (
        <section
            id="jejak-hijau"
            aria-labelledby={page ? undefined : 'jejak-title'}
            aria-label={page ? 'Catatan Jejak Hijau' : undefined}
            className="mm-dark relative overflow-hidden bg-navy py-24 text-white sm:py-32 lg:py-36"
        >
            <Contour tone="dark" className="h-64" />
            <Mangrove tone="dark" />
            <Container className="relative">
                {!page && (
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
                )}

                {/* Angka mangrove dan foto */}
                <div
                    className={cn(
                        'grid gap-14 lg:grid-cols-12 lg:items-center lg:gap-x-6',
                        !page && 'mt-12 lg:mt-14',
                    )}
                >
                    <Reveal className="lg:col-span-6">
                        <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                            <CountUp
                                value={mangrove.total}
                                className="font-display text-[clamp(3rem,6vw,4.5rem)] leading-none font-bold tracking-[-0.01em] text-white"
                            />
                            <span className="text-[1.125rem] font-semibold text-white sm:text-[1.25rem]">
                                {mangrove.caption}
                            </span>
                        </p>
                        <div className="mt-8">
                            <SeedlingMatrix />
                        </div>
                        <p className="mm-muted-dark mt-4 text-[0.75rem] text-sand">
                            {mangrove.source}
                        </p>
                    </Reveal>

                    <Reveal
                        as="figure"
                        delay={120}
                        className="group lg:col-span-5 lg:col-start-8"
                    >
                        <Photo
                            image={documentation.image}
                            sizes="(min-width: 1024px) 42vw, 100vw"
                            zoom
                            className="aspect-[4/3] rounded-lg bg-navy-deep lg:aspect-[5/4]"
                        />
                        <PhotoCredit
                            image={documentation.image}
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
                        {timeline.map((entry) => (
                            <li
                                key={entry.id}
                                className="relative pl-9 md:pt-9 md:pl-0"
                            >
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        'absolute top-1 left-0 size-3.5 rounded-full md:top-0',
                                        entry.upcoming
                                            ? 'border-2 border-dashed border-sand bg-navy'
                                            : 'bg-sand',
                                    )}
                                />
                                <p className="text-[0.875rem] font-semibold text-sand">
                                    {entry.date}
                                </p>
                                <h3 className="mt-2 font-display text-[1.375rem] leading-snug font-bold text-white">
                                    {entry.title}
                                </h3>
                                <p className="mm-muted-dark mt-2 text-[1rem] leading-relaxed text-mist">
                                    {entry.description}
                                </p>
                                {entry.source && (
                                    <p className="mm-muted-dark mt-2 text-[0.75rem] text-sand">
                                        Sumber: {entry.source}
                                    </p>
                                )}
                            </li>
                        ))}
                    </ol>
                </Reveal>

                {/* Bank Sampah */}
                <Reveal className="mt-14 border-t border-line-dark pt-10 sm:mt-16">
                    <h3 className="text-[0.8125rem] font-semibold tracking-[0.12em] text-sand uppercase">
                        {bankSampah.title}
                    </h3>
                    <dl className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-12">
                        {bankSampah.facts.map((fact) => (
                            <div
                                key={fact.id}
                                className="grid grid-cols-[6.5rem_1fr] items-center gap-4 sm:flex sm:flex-col sm:items-start sm:gap-2"
                            >
                                <dd className="font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-none font-bold tracking-[-0.01em] text-white tabular-nums">
                                    {fact.value}
                                </dd>
                                <dt className="mm-muted-dark text-[1.0625rem] leading-snug text-mist">
                                    {fact.label}
                                </dt>
                            </div>
                        ))}
                    </dl>
                    <p className="mm-muted-dark mt-8 text-[0.75rem] text-sand">
                        {bankSampah.source}
                    </p>

                    <details className="group mt-10 max-w-[28rem] border-t border-line-dark">
                        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-[1.0625rem] font-semibold text-white [&::-webkit-details-marker]:hidden">
                            {bankSampah.calculatorLabel}
                            <Plus
                                className="size-5 text-sand transition-transform duration-200 group-open:rotate-45"
                                aria-hidden="true"
                            />
                        </summary>
                        <div className="pt-2 pb-2">
                            <WasteCalculator />
                        </div>
                    </details>
                </Reveal>
            </Container>
        </section>
    );
}
