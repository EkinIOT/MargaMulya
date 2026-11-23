import { ArrowRight } from 'lucide-react';
import { useId, useState } from 'react';
import { images, jejakHijau } from '@/data/homepage';
import { useInView } from '@/hooks/use-in-view';
import { cn } from '@/lib/utils';
import { Photo } from './photo';
import {
    buttonClass,
    Container,
    CountUp,
    Eyebrow,
    formatNumber,
    formatRupiah,
    Reveal,
    SampleBadge,
} from './primitives';

/* Matriks titik: 1 titik = 100 bibit, diwarnai per aksi tanam */
function SeedlingMatrix() {
    const { ref, inView } = useInView<HTMLDivElement>({ threshold: 0.4 });
    const { batches, dotValue } = jejakHijau.mangrove;
    const tones = ['bg-terra-soft', 'bg-dot'];

    let index = 0;

    return (
        <div ref={ref}>
            <div
                className="flex flex-wrap gap-6"
                role="img"
                aria-label={batches
                    .map(
                        (b) => `${formatNumber(b.value)} bibit pada ${b.label}`,
                    )
                    .join(', ')}
            >
                {batches.map((batch, batchIndex) => (
                    <div key={batch.id}>
                        <div
                            className="grid grid-cols-5 gap-1.5"
                            aria-hidden="true"
                        >
                            {Array.from({ length: batch.value / dotValue }).map(
                                () => {
                                    const delay = index++ * 45;

                                    return (
                                        <span
                                            key={delay}
                                            className={cn(
                                                'size-3.5 rounded-full transition-[opacity,transform] duration-500 motion-reduce:transition-none sm:size-4',
                                                tones[
                                                    batchIndex % tones.length
                                                ],
                                                inView
                                                    ? 'scale-100 opacity-100'
                                                    : 'scale-50 opacity-0',
                                            )}
                                            style={{
                                                transitionDelay: `${delay}ms`,
                                            }}
                                        />
                                    );
                                },
                            )}
                        </div>
                        <p className="mm-muted-dark mt-2.5 flex items-center gap-2 text-[0.8125rem] text-mist">
                            <span
                                aria-hidden="true"
                                className={cn(
                                    'size-2 rounded-full',
                                    tones[batchIndex % tones.length],
                                )}
                            />
                            {batch.label} · {formatNumber(batch.value)}
                        </p>
                    </div>
                ))}
            </div>
            <p className="mm-muted-dark mt-3 text-[0.75rem] text-mist/80">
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
                        className="min-h-12 w-full min-w-0 rounded-lg border border-white/30 bg-forest-deep px-3 text-[0.9375rem] text-white"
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
                        className="min-h-12 w-full min-w-0 rounded-lg border border-white/30 bg-forest-deep px-3 text-[0.9375rem] text-white tabular-nums"
                    />
                </label>
            </div>

            <p
                className="border-t border-white/15 pt-4 text-[0.875rem] text-mist"
                aria-live="polite"
            >
                Perkiraan nilai
                <output className="mt-1 block font-display text-[2rem] leading-none font-bold tracking-[-0.02em] text-white tabular-nums">
                    {formatRupiah(total)}
                </output>
            </p>
        </form>
    );
}

export function JejakHijau() {
    const { mangrove, documentation, timeline, bankSampah } = jejakHijau;
    const docCredit = images[documentation.image].credit;

    return (
        <section
            id="jejak-hijau"
            aria-labelledby="jejak-title"
            className="mt-28 bg-forest pt-20 pb-20 text-white sm:mt-40 sm:pt-28 sm:pb-28"
        >
            <Container>
                {/* Judul */}
                <Reveal className="grid gap-8 lg:grid-cols-12 lg:gap-10">
                    <div className="lg:col-span-8">
                        <Eyebrow tone="dark">{jejakHijau.eyebrow}</Eyebrow>
                        <h2
                            id="jejak-title"
                            className="mt-5 font-display text-[clamp(2.25rem,5.4vw,4.375rem)] leading-[1.02] font-bold tracking-[-0.035em] text-white"
                        >
                            {jejakHijau.titleLines[0]}
                            <br />
                            <span className="text-dot">
                                {jejakHijau.titleLines[1]}
                            </span>
                        </h2>
                    </div>
                    <p className="mm-muted-dark self-end text-[1.0625rem] leading-relaxed text-mist-soft lg:col-span-4">
                        {jejakHijau.description}
                    </p>
                </Reveal>

                {/* Angka mangrove dan foto */}
                <div className="mt-16 grid gap-12 sm:mt-20 lg:grid-cols-12 lg:gap-10">
                    <Reveal className="lg:col-span-5">
                        <p className="flex flex-col">
                            <CountUp
                                value={mangrove.total}
                                className="font-display text-[clamp(4.5rem,11vw,8.5rem)] leading-[0.9] font-bold tracking-[-0.05em] text-white"
                            />
                            <span className="mm-muted-dark mt-3 max-w-[20rem] text-[1.0625rem] text-mist-soft">
                                {mangrove.caption}
                            </span>
                        </p>

                        <div className="mt-9">
                            <SeedlingMatrix />
                        </div>

                        <dl className="mt-9 grid grid-cols-2 gap-6 border-t border-white/20 pt-6">
                            {mangrove.facts.map((fact) => (
                                <div key={fact.id}>
                                    <dt className="sr-only">{fact.label}</dt>
                                    <dd className="font-display text-[2.25rem] leading-none font-bold text-white">
                                        {fact.value}
                                    </dd>
                                    <dd className="mm-muted-dark mt-2 text-[0.875rem] leading-snug text-mist">
                                        {fact.label}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                        <p className="mm-muted-dark mt-5 text-[0.75rem] text-mist/80">
                            {mangrove.source}
                        </p>
                    </Reveal>

                    <Reveal
                        as="figure"
                        delay={120}
                        className="group lg:col-span-7 lg:pt-6"
                    >
                        <Photo
                            image={documentation.image}
                            sizes="(min-width: 1024px) 56vw, 100vw"
                            zoom
                            className="aspect-[4/3] rounded-sm bg-forest-deep lg:aspect-[7/6]"
                        />
                        <figcaption className="mm-muted-dark mt-3 text-[0.8125rem] leading-snug text-mist">
                            {documentation.caption}{' '}
                            <span className="text-mist/80">
                                Foto: {docCredit.author}, {docCredit.license}.
                            </span>
                        </figcaption>
                    </Reveal>
                </div>

                {/* Linimasa */}
                <Reveal className="mt-20 sm:mt-28">
                    <h3 className="font-display text-[1.25rem] font-semibold text-white">
                        Linimasa aksi
                    </h3>
                    <ol className="relative mt-8 grid gap-8 md:grid-cols-4 md:gap-6">
                        <span
                            aria-hidden="true"
                            className="absolute top-[0.4375rem] right-0 left-0 hidden h-px bg-white/25 md:block"
                        />
                        <span
                            aria-hidden="true"
                            className="absolute top-0 bottom-0 left-[0.4375rem] w-px bg-white/25 md:hidden"
                        />
                        {timeline.map((entry) => (
                            <li
                                key={entry.id}
                                className="relative pl-8 md:pt-8 md:pl-0"
                            >
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        'absolute top-0.5 left-0 size-3.5 rounded-full md:top-0',
                                        entry.upcoming
                                            ? 'border-2 border-dashed border-terra-soft bg-forest'
                                            : 'bg-terra-soft',
                                    )}
                                />
                                <p className="font-display text-[0.875rem] font-semibold text-terra-soft">
                                    {entry.date}
                                </p>
                                <p className="mt-1.5 font-display text-[1.125rem] leading-snug font-semibold text-white">
                                    {entry.title}
                                </p>
                                <p className="mm-muted-dark mt-1.5 text-[0.9375rem] leading-relaxed text-mist">
                                    {entry.description}
                                </p>
                                {entry.source && (
                                    <p className="mm-muted-dark mt-2 text-[0.75rem] text-mist/80">
                                        Sumber: {entry.source}
                                    </p>
                                )}
                            </li>
                        ))}
                    </ol>
                </Reveal>

                {/* Bank Sampah */}
                <Reveal className="mt-20 grid gap-12 border-t border-white/20 pt-12 sm:mt-28 sm:pt-16 lg:grid-cols-12 lg:gap-10">
                    <div className="lg:col-span-4">
                        <h3 className="font-display text-[1.5rem] leading-tight font-bold tracking-[-0.02em] text-white sm:text-[1.75rem]">
                            {bankSampah.title}
                        </h3>
                        <p className="mm-muted-dark mt-4 text-[1rem] leading-relaxed text-mist-soft">
                            {bankSampah.description}
                        </p>
                    </div>

                    <div className="lg:col-span-4">
                        <dl className="grid grid-cols-3 gap-4 lg:grid-cols-1 lg:gap-0">
                            {bankSampah.facts.map((fact) => (
                                <div
                                    key={fact.id}
                                    className="lg:flex lg:items-baseline lg:gap-5 lg:border-b lg:border-white/15 lg:py-4 lg:first:pt-0"
                                >
                                    <dt className="sr-only">{fact.label}</dt>
                                    <dd className="font-display text-[clamp(1.75rem,4vw,2.5rem)] leading-none font-bold text-white tabular-nums lg:w-28 lg:shrink-0">
                                        {fact.value}
                                    </dd>
                                    <dd className="mm-muted-dark mt-2 text-[0.875rem] leading-snug text-mist lg:mt-0">
                                        {fact.label}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                        <p className="mm-muted-dark mt-5 text-[0.75rem] text-mist/80">
                            {bankSampah.source}
                        </p>
                    </div>

                    <div className="lg:col-span-4">
                        <WasteCalculator />
                    </div>
                </Reveal>

                <div className="mt-14 flex flex-wrap gap-3 sm:mt-16">
                    <a
                        href={jejakHijau.primaryCta.href}
                        className={buttonClass('terra')}
                    >
                        {jejakHijau.primaryCta.label}
                        <ArrowRight
                            className="size-4 transition-transform duration-300 group-hover/btn:translate-x-0.5"
                            aria-hidden="true"
                        />
                    </a>
                    <a
                        href={jejakHijau.secondaryCta.href}
                        className={buttonClass('outline-light')}
                    >
                        {jejakHijau.secondaryCta.label}
                    </a>
                </div>
            </Container>
        </section>
    );
}
