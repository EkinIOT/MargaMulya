import { potentialIntro, potentials } from '@/data/homepage';
import type { Potential } from '@/data/homepage';
import { cn } from '@/lib/utils';
import { Photo } from './photo';
import { Container, Eyebrow, Reveal } from './primitives';

function PotentialText({
    item,
    className,
}: {
    item: Potential;
    className?: string;
}) {
    return (
        <div className={className}>
            <div className="flex items-baseline gap-4">
                <span className="font-display text-[0.875rem] font-semibold text-terra-deep tabular-nums">
                    {item.number}
                </span>
                <h3 className="font-display text-[1.5rem] leading-tight font-bold tracking-[-0.02em] text-forest sm:text-[1.75rem]">
                    {item.title}
                </h3>
            </div>
            <p className="mm-muted mt-3 max-w-[30rem] text-[1rem] leading-relaxed text-ink-muted">
                {item.description}
            </p>
            <ul
                className="mt-4 flex flex-wrap gap-x-5 gap-y-1"
                aria-label={`Kata kunci ${item.title}`}
            >
                {item.tags.map((tag) => (
                    <li
                        key={tag}
                        className="text-[0.8125rem] font-medium text-sage before:mr-2 before:text-terra before:content-['/']"
                    >
                        {tag}
                    </li>
                ))}
            </ul>
        </div>
    );
}

export function VillagePotential() {
    const [mangrove, kelapa, perikanan] = potentials;

    return (
        <section
            id="potensi"
            aria-labelledby="potensi-title"
            className="pt-24 sm:pt-36"
        >
            <Container>
                <Reveal className="grid gap-6 lg:grid-cols-12 lg:gap-10">
                    <div className="lg:col-span-9">
                        <Eyebrow>{potentialIntro.eyebrow}</Eyebrow>
                        <h2
                            id="potensi-title"
                            className="mt-5 font-display text-[clamp(2.25rem,5.6vw,4.5rem)] leading-[1.02] font-bold tracking-[-0.035em] text-forest"
                        >
                            {potentialIntro.title}
                        </h2>
                    </div>
                    <p className="mm-muted self-end text-[1rem] leading-relaxed text-ink-muted lg:col-span-3">
                        {potentialIntro.description}
                    </p>
                </Reveal>

                <div className="mt-14 grid gap-14 sm:mt-20 lg:grid-cols-12 lg:gap-10">
                    {/* 01: foto tegak */}
                    <Reveal as="article" className="group lg:col-span-5">
                        <Photo
                            image={mangrove.image}
                            sizes="(min-width: 1024px) 40vw, 100vw"
                            zoom
                            className="aspect-[4/5] rounded-sm"
                        />
                        <PotentialText item={mangrove} className="mt-7" />
                    </Reveal>

                    {/* 02: teks dulu, foto persegi bergeser ke kanan */}
                    <Reveal
                        as="article"
                        delay={120}
                        className="group flex flex-col lg:col-span-6 lg:col-start-7 lg:pt-28"
                    >
                        <PotentialText
                            item={kelapa}
                            className="order-2 mt-7 lg:order-1 lg:mt-0 lg:mb-10"
                        />
                        <Photo
                            image={kelapa.image}
                            sizes="(min-width: 1024px) 40vw, 100vw"
                            zoom
                            className="order-1 aspect-[4/3] rounded-sm lg:order-2 lg:ml-auto lg:aspect-square lg:w-[82%]"
                        />
                    </Reveal>
                </div>

                {/* 03: foto lebar dengan panel teks menumpuk di kanan bawah */}
                <Reveal as="article" className="group relative mt-14 sm:mt-24">
                    <Photo
                        image={perikanan.image}
                        sizes="(min-width: 1280px) 1216px, 100vw"
                        zoom
                        className={cn(
                            'aspect-[4/3] rounded-sm sm:aspect-[16/8] lg:aspect-[21/8]',
                        )}
                        imgClassName="object-[center_60%]"
                    />
                    <div className="relative -mt-16 ml-auto max-w-[30rem] rounded-tl-2xl bg-cream pt-7 pl-6 sm:-mt-28 sm:pt-9 sm:pl-10">
                        <PotentialText item={perikanan} />
                    </div>
                </Reveal>
            </Container>
        </section>
    );
}
