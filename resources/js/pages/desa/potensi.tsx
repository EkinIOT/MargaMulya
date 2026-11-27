import { Head } from '@inertiajs/react';
import { MSMEShowcase } from '@/components/home/msme-showcase';
import { CoastOrnament } from '@/components/home/ornaments';
import { Photo, PhotoCredit } from '@/components/home/photo';
import {
    AppLink,
    Container,
    PageHeader,
    Reveal,
    textLinkClass,
} from '@/components/home/primitives';
import { potentialIntro, potentials } from '@/data/homepage';
import { cn } from '@/lib/utils';

export default function Potensi() {
    return (
        <>
            <Head title="UMKM dan Wisata">
                <meta name="description" content={potentialIntro.description} />
            </Head>

            <PageHeader
                eyebrow="UMKM dan Wisata"
                title={potentialIntro.title}
                description="Tiga potensi yang membentuk keseharian warga pesisir: wisata pantai, olahan kelapa, dan perikanan. Di bawahnya ada etalase produk UMKM."
            />

            <section
                aria-label="Potensi desa"
                className="relative overflow-hidden pb-16 sm:pb-20"
            >
                <CoastOrnament shape={5} corner="top-right" />
                <Container className="relative">
                    <ul className="flex flex-col gap-20 lg:gap-28">
                        {potentials.map((item, index) => (
                            <Reveal
                                as="li"
                                key={item.id}
                                className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-x-10"
                            >
                                <figure
                                    className={cn(
                                        'group lg:col-span-7',
                                        index % 2 === 1 && 'lg:order-2',
                                    )}
                                >
                                    <Photo
                                        image={item.image}
                                        sizes="(min-width: 1024px) 58vw, 100vw"
                                        zoom
                                        className="aspect-[4/3] rounded-lg lg:aspect-[16/10]"
                                    />
                                    <figcaption className="mt-3">
                                        <PhotoCredit image={item.image} />
                                    </figcaption>
                                </figure>

                                <div
                                    className={cn(
                                        'flex flex-col gap-4 lg:col-span-5',
                                        index % 2 === 1 && 'lg:order-1',
                                    )}
                                >
                                    <p className="font-display text-[0.9375rem] font-semibold text-steel tabular-nums">
                                        {String(index + 1).padStart(2, '0')}
                                    </p>
                                    <h2 className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.15] font-bold tracking-[-0.01em] text-navy">
                                        {item.title}
                                    </h2>
                                    <p className="text-[1.0625rem] leading-[1.7] text-ink">
                                        {item.detail}
                                    </p>
                                    {item.link && (
                                        <div>
                                            <AppLink
                                                href={item.link.href}
                                                className={textLinkClass()}
                                            >
                                                {item.link.label} →
                                            </AppLink>
                                        </div>
                                    )}
                                </div>
                            </Reveal>
                        ))}
                    </ul>
                </Container>
            </section>

            <div className="relative overflow-hidden bg-wash">
                <MSMEShowcase />
            </div>
        </>
    );
}
