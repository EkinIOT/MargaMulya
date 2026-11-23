import { statistics, statisticsIntro } from '@/data/homepage';
import { cn } from '@/lib/utils';
import { Container, CountUp, Eyebrow, Reveal } from './primitives';

export function VillageStatistics() {
    return (
        <section
            id="profil"
            aria-labelledby="profil-title"
            className="pt-24 sm:pt-32"
        >
            <Container>
                <Reveal className="grid gap-6 lg:grid-cols-12 lg:gap-10">
                    <div className="lg:col-span-5">
                        <Eyebrow>{statisticsIntro.eyebrow}</Eyebrow>
                        <h2
                            id="profil-title"
                            className="mt-4 font-display text-[clamp(1.75rem,3.4vw,2.5rem)] leading-[1.1] font-bold tracking-[-0.025em] text-forest"
                        >
                            {statisticsIntro.title}
                        </h2>
                    </div>
                    <p className="mm-muted max-w-[34rem] self-end text-[1rem] leading-relaxed text-ink-muted lg:col-span-6 lg:col-start-7">
                        {statisticsIntro.description}
                    </p>
                </Reveal>

                <dl className="mt-12 grid border-t-2 border-forest sm:mt-16 md:grid-cols-3">
                    {statistics.map((stat, index) => (
                        <Reveal
                            key={stat.id}
                            delay={index * 120}
                            className={cn(
                                'flex flex-col py-8 md:py-10',
                                index > 0 &&
                                    'border-t border-stone md:border-t-0 md:border-l md:pl-8 lg:pl-10',
                                index < statistics.length - 1 &&
                                    'md:pr-8 lg:pr-10',
                            )}
                        >
                            <dt className="order-2 mt-3 text-[1rem] font-medium text-ink">
                                {stat.label}
                            </dt>
                            <dd className="order-1 flex items-baseline gap-2.5">
                                <CountUp
                                    value={stat.value}
                                    decimals={stat.decimals}
                                    className={cn(
                                        'font-display text-[clamp(3.25rem,6.4vw,5.25rem)] leading-none font-bold tracking-[-0.04em]',
                                        stat.id === 'bibit'
                                            ? 'text-teal'
                                            : 'text-forest',
                                    )}
                                />
                                <span className="font-display text-[1.125rem] font-semibold text-sage">
                                    {stat.unit}
                                </span>
                            </dd>
                            <dd className="mm-muted order-3 mt-2 text-[0.8125rem] leading-snug text-ink-muted">
                                Sumber: {stat.source}
                            </dd>
                        </Reveal>
                    ))}
                </dl>
            </Container>
        </section>
    );
}
