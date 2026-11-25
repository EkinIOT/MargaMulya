import { statistics } from '@/data/homepage';
import { Container, CountUp, Reveal } from './primitives';

export function VillageStatistics() {
    return (
        <section aria-label="Angka desa" className="pb-24 sm:pb-32">
            <Container>
                <Reveal className="grid gap-10 border-t border-stone pt-12 sm:grid-cols-3 sm:gap-8 lg:gap-12">
                    {statistics.map((item) => (
                        <div key={item.id} className="flex flex-col gap-2">
                            <p className="flex items-baseline gap-2.5">
                                <CountUp
                                    value={item.value}
                                    decimals={item.decimals}
                                    className="font-display text-[clamp(3rem,5.2vw,4rem)] leading-none font-extrabold tracking-[-0.02em] text-forest"
                                />
                                <span className="font-display text-[1.25rem] font-semibold text-forest">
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
