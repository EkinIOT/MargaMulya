import { potentialIntro, potentials } from '@/data/homepage';
import { Photo, PhotoCredit } from './photo';
import {
    AppLink,
    Container,
    Reveal,
    SectionHeading,
    textLinkClass,
} from './primitives';

export function VillagePotential() {
    return (
        <section
            id="potensi"
            aria-labelledby="potensi-title"
            className="pb-24 sm:pb-32 lg:pb-36"
        >
            <Container>
                <Reveal>
                    <SectionHeading
                        id="potensi-title"
                        eyebrow={potentialIntro.eyebrow}
                        title={potentialIntro.title}
                        description={potentialIntro.description}
                    />
                </Reveal>

                <ul className="mt-14 grid gap-12 md:grid-cols-3 md:gap-8 lg:mt-16">
                    {potentials.map((item, index) => (
                        <Reveal
                            as="li"
                            key={item.id}
                            delay={index * 110}
                            className="group flex flex-col gap-4"
                        >
                            <Photo
                                image={item.image}
                                sizes="(min-width: 768px) 33vw, 100vw"
                                zoom
                                className="aspect-[4/3] rounded-lg md:aspect-[4/4.6]"
                            />
                            <div className="flex flex-col gap-1.5">
                                <h3 className="font-display text-[1.375rem] font-bold text-forest">
                                    {item.title}
                                </h3>
                                <p className="mm-muted text-[1rem] leading-relaxed text-ink-muted">
                                    {item.description}
                                </p>
                                <PhotoCredit
                                    image={item.image}
                                    className="mt-1"
                                />
                            </div>
                        </Reveal>
                    ))}
                </ul>

                <Reveal className="mt-14">
                    <AppLink
                        href={potentialIntro.link.href}
                        className={textLinkClass()}
                    >
                        {potentialIntro.link.label} →
                    </AppLink>
                </Reveal>
            </Container>
        </section>
    );
}
