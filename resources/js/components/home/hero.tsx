import { ArrowDown, ArrowRight } from 'lucide-react';
import { hero, images } from '@/data/homepage';
import { Photo } from './photo';
import { buttonClass, Container } from './primitives';

export function Hero() {
    const credit = images[hero.image].credit;

    return (
        <section id="beranda" aria-labelledby="hero-title" className="relative">
            <div className="relative h-[24rem] sm:h-[32rem] lg:h-[clamp(34rem,78vh,46rem)]">
                <Photo
                    image={hero.image}
                    sizes="100vw"
                    priority
                    showTag
                    tagPosition="top-right"
                    className="absolute inset-0"
                    imgClassName="object-[center_55%]"
                />
            </div>

            <Container className="relative">
                <div className="relative -mt-28 max-w-[62rem] rounded-tr-2xl bg-cream pt-8 pr-6 sm:-mt-44 sm:pt-11 sm:pr-14 lg:-mt-64 lg:max-w-[min(62rem,calc(100%-17rem))]">
                    <p className="mm-muted mb-5 text-[0.8125rem] font-medium tracking-[0.08em] text-ink-muted uppercase">
                        {hero.eyebrow}
                    </p>
                    <h1
                        id="hero-title"
                        className="font-display text-[clamp(2.6rem,7vw,5.5rem)] leading-[0.98] font-bold tracking-[-0.035em] text-forest"
                    >
                        {hero.titleLines[0]}
                        <br />
                        <span className="text-sage">{hero.titleLines[1]}</span>
                    </h1>

                    <div className="mt-8 flex flex-wrap items-end gap-x-10 gap-y-6">
                        <p className="mm-muted max-w-[28rem] flex-[1_1_20rem] text-[1.0625rem] leading-relaxed text-ink-muted">
                            {hero.description}
                        </p>
                        <div className="flex flex-wrap gap-3">
                            <a
                                href={hero.primaryCta.href}
                                className={buttonClass('forest')}
                            >
                                {hero.primaryCta.label}
                                <ArrowDown
                                    className="size-4 transition-transform duration-300 group-hover/btn:translate-y-0.5"
                                    aria-hidden="true"
                                />
                            </a>
                            <a
                                href={hero.secondaryCta.href}
                                className={buttonClass('outline')}
                            >
                                {hero.secondaryCta.label}
                                <ArrowRight
                                    className="size-4 transition-transform duration-300 group-hover/btn:translate-x-0.5"
                                    aria-hidden="true"
                                />
                            </a>
                        </div>
                    </div>
                </div>

                <div className="mt-8 flex flex-col gap-3 lg:absolute lg:right-8 lg:bottom-1 lg:mt-0 lg:max-w-[15rem]">
                    <p className="border-l-2 border-terra pl-4 text-[0.9375rem] leading-snug font-medium text-forest">
                        {hero.location}
                    </p>
                    <p className="mm-muted pl-[1.125rem] text-[0.75rem] leading-snug text-ink-muted">
                        Foto ilustrasi: {credit.title}, {credit.author},{' '}
                        {credit.license}
                    </p>
                </div>
            </Container>
        </section>
    );
}
