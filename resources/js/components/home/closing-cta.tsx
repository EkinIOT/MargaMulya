import { ArrowRight, ExternalLink } from 'lucide-react';
import { closing, images } from '@/data/homepage';
import { Photo } from './photo';
import { buttonClass, Container, Eyebrow, Reveal } from './primitives';

export function ClosingCta() {
    const [main, second, third] = closing.images;
    const mainCredit = images[main].credit;

    return (
        <section
            id="galeri"
            aria-labelledby="galeri-title"
            className="pt-24 pb-24 sm:pt-36 sm:pb-36"
        >
            <Container>
                <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
                    <Reveal className="flex flex-col justify-center lg:col-span-5">
                        <Eyebrow>{closing.eyebrow}</Eyebrow>
                        <h2
                            id="galeri-title"
                            className="mt-5 font-display text-[clamp(2.5rem,5.6vw,4.75rem)] leading-[1] font-bold tracking-[-0.04em] text-forest"
                        >
                            {closing.title}
                        </h2>
                        <p className="mm-muted mt-6 max-w-[28rem] text-[1.0625rem] leading-relaxed text-ink-muted">
                            {closing.description}
                        </p>
                        <div className="mt-9 flex flex-wrap gap-3">
                            <a
                                href={closing.primaryCta.href}
                                className={buttonClass('forest')}
                            >
                                {closing.primaryCta.label}
                                <ArrowRight
                                    className="size-4 transition-transform duration-300 group-hover/btn:translate-x-0.5"
                                    aria-hidden="true"
                                />
                            </a>
                            <a
                                href={closing.secondaryCta.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={buttonClass('outline')}
                            >
                                {closing.secondaryCta.label}
                                <ExternalLink
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                <span className="sr-only">
                                    (membuka tab baru)
                                </span>
                            </a>
                        </div>
                    </Reveal>

                    {/* Kolase asimetris: foto asli kantor desa paling besar */}
                    <div className="grid grid-cols-6 gap-3 sm:gap-4 lg:col-span-7">
                        <Reveal
                            as="figure"
                            className="group col-span-6 sm:col-span-4 sm:row-span-2"
                        >
                            <Photo
                                image={main}
                                sizes="(min-width: 1024px) 38vw, (min-width: 640px) 66vw, 100vw"
                                zoom
                                className="aspect-[4/3] rounded-sm sm:aspect-auto sm:h-full sm:min-h-[26rem]"
                            />
                            <figcaption className="mm-muted mt-2 text-[0.75rem] leading-snug text-ink-muted">
                                {images[main].illustrative
                                    ? 'Foto ilustrasi. '
                                    : 'Kantor Desa Marga Mulya. '}
                                Foto: {mainCredit.author}, {mainCredit.license}
                            </figcaption>
                        </Reveal>
                        <Reveal
                            delay={120}
                            className="group col-span-3 sm:col-span-2 sm:pt-10"
                        >
                            <Photo
                                image={second}
                                sizes="(min-width: 640px) 20vw, 50vw"
                                zoom
                                className="aspect-[3/4] rounded-sm"
                            />
                        </Reveal>
                        <Reveal
                            delay={220}
                            className="group col-span-3 sm:col-span-2"
                        >
                            <Photo
                                image={third}
                                sizes="(min-width: 640px) 20vw, 50vw"
                                zoom
                                className="aspect-[3/4] rounded-sm sm:aspect-square"
                            />
                        </Reveal>
                    </div>
                </div>
            </Container>
        </section>
    );
}
