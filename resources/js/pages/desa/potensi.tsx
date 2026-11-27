import { Head } from '@inertiajs/react';
import { CoastOrnament } from '@/components/home/ornaments';
import { Photo, PhotoCredit } from '@/components/home/photo';
import {
    AppLink,
    Container,
    PageHeader,
    Reveal,
    SectionHeading,
    textLinkClass,
} from '@/components/home/primitives';
import { Marketplace } from '@/components/potensi/marketplace';
import { PenjelajahWisata } from '@/components/potensi/penjelajah-wisata';
import { potentialIntro, potentials } from '@/data/homepage';
import { cn } from '@/lib/utils';
import type { Destinasi, Produk } from '@/types/potensi';

const deskripsi =
    'Jelajahi wisata pesisir Desa Marga Mulya lewat peta, lalu temukan produk UMKM warga yang bisa dipesan langsung lewat WhatsApp.';

export default function Potensi({
    produk,
    destinasi,
    kategoriProduk,
}: {
    produk: Produk[];
    destinasi: Destinasi[];
    kategoriProduk: string[];
}) {
    return (
        <>
            <Head title="UMKM dan Wisata">
                <meta name="description" content={deskripsi} />
            </Head>

            <PageHeader
                eyebrow="UMKM dan Wisata"
                title="Jelajahi wisata, temukan produk warga"
                description={deskripsi}
            />

            {/* Header halaman punya jarak bawah. Tarik section gelap agar menempel. */}
            <div className="-mt-12 sm:-mt-14">
                <PenjelajahWisata destinasi={destinasi} />
            </div>

            <Marketplace produk={produk} kategori={kategoriProduk} />

            <section
                aria-labelledby="potensi-pendukung"
                className="relative overflow-hidden py-16 sm:py-20 lg:py-24"
            >
                <CoastOrnament shape={5} corner="top-right" />
                <Container className="relative">
                    <Reveal>
                        <SectionHeading
                            id="potensi-pendukung"
                            eyebrow={potentialIntro.eyebrow}
                            title={potentialIntro.title}
                            description={potentialIntro.description}
                        />
                    </Reveal>

                    <ul className="mt-12 flex flex-col gap-20 lg:mt-14 lg:gap-28">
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
                                    <h3 className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.15] font-bold tracking-[-0.01em] text-navy">
                                        {item.title}
                                    </h3>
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
        </>
    );
}
