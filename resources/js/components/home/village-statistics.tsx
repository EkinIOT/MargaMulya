import { statistics } from '@/data/homepage';
import { Container, CountUp, Reveal } from './primitives';

/** Angka kunci desa: satu pita dengan pembatas tipis, bukan tiga kartu terpisah. */
export function VillageStatistics() {
    return (
        <section
            aria-label="Angka desa"
            className="relative overflow-hidden pb-10 sm:pb-14"
        >
            <Container className="relative">
                <Reveal className="grid divide-y divide-stone border-y border-stone sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                    {statistics.map((item) => (
                        <div
                            key={item.id}
                            className="flex flex-col gap-1.5 py-5 sm:px-8 sm:py-6 sm:first:pl-0 sm:last:pr-0"
                        >
                            <p className="order-1 flex items-baseline gap-2.5">
                                <CountUp
                                    value={item.value}
                                    decimals={item.decimals}
                                    className="font-display text-[clamp(2.25rem,4vw,3rem)] leading-none font-bold tracking-[-0.02em] text-terra-deep"
                                />
                                <span className="font-display text-[1.25rem] font-semibold text-navy">
                                    {item.unit}
                                </span>
                            </p>
                            <p className="order-2 text-[1.0625rem] font-medium text-ink">
                                {item.label}
                            </p>
                            <p className="mm-muted order-3 text-[0.8125rem] leading-snug text-ink-muted">
                                Sumber: {item.source}
                            </p>
                        </div>
                    ))}
                </Reveal>
            </Container>
        </section>
    );
}
