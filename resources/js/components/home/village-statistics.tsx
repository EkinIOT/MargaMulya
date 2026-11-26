import { statistics } from '@/data/homepage';
import { DotGrid, PlusMarks } from './ornaments';
import { Container, CountUp, Reveal } from './primitives';

export function VillageStatistics() {
    return (
        <section
            aria-label="Angka desa"
            className="relative overflow-hidden pb-16 sm:pb-20"
        >
            <DotGrid />
            <PlusMarks />
            <Container className="relative">
                <Reveal className="grid gap-4 sm:grid-cols-3 sm:gap-5">
                    {statistics.map((item) => (
                        <div
                            key={item.id}
                            className="flex flex-col gap-2 rounded-lg border border-stone bg-white p-6"
                        >
                            <p className="flex items-baseline gap-2.5">
                                <CountUp
                                    value={item.value}
                                    decimals={item.decimals}
                                    className="font-display text-[clamp(2.25rem,3.6vw,2.75rem)] leading-none font-bold tracking-[-0.01em] text-navy"
                                />
                                <span className="font-display text-[1.25rem] font-semibold text-navy">
                                    {item.unit}
                                </span>
                            </p>
                            <p className="text-[1.0625rem] font-medium text-ink">
                                {item.label}
                            </p>
                            <p className="mm-muted text-[0.8125rem] leading-snug text-ink-muted">
                                Sumber: {item.source}
                            </p>
                        </div>
                    ))}
                </Reveal>
            </Container>
        </section>
    );
}
