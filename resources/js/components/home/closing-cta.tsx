import { closing } from '@/data/homepage';
import { Photo, PhotoCredit } from './photo';
import {
    AppLink,
    buttonClass,
    Container,
    Reveal,
    textLinkClass,
} from './primitives';

export function ClosingCta() {
    return (
        <section
            aria-labelledby="penutup-title"
            className="pb-24 sm:pb-32 lg:pb-36"
        >
            <Container className="grid items-center gap-12 lg:grid-cols-12 lg:gap-x-6">
                <Reveal as="figure" className="group lg:col-span-6">
                    <Photo
                        image={closing.image}
                        sizes="(min-width: 1024px) 50vw, 100vw"
                        zoom
                        className="aspect-[4/3] rounded-lg lg:aspect-auto lg:h-[27.5rem]"
                    />
                    <PhotoCredit image={closing.image} className="mt-3" />
                </Reveal>

                <Reveal
                    delay={120}
                    className="flex flex-col gap-6 lg:col-span-5 lg:col-start-8"
                >
                    <h2
                        id="penutup-title"
                        className="font-display text-[clamp(2.25rem,4.6vw,3rem)] leading-[1.1] font-extrabold tracking-[-0.02em] text-balance text-forest"
                    >
                        {closing.title}
                    </h2>
                    <p className="mm-muted text-[1.0625rem] leading-[1.65] text-ink-muted sm:text-[1.125rem]">
                        {closing.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-7 gap-y-3 pt-2">
                        <AppLink
                            href={closing.primaryCta.href}
                            className={buttonClass(
                                'forest',
                                'min-h-14 px-8 text-[1.0625rem]',
                            )}
                        >
                            {closing.primaryCta.label}
                        </AppLink>
                        <a
                            href={closing.secondaryCta.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={textLinkClass()}
                        >
                            {closing.secondaryCta.label} ↗
                            <span className="sr-only">(membuka tab baru)</span>
                        </a>
                    </div>
                </Reveal>
            </Container>
        </section>
    );
}
