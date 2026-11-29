import { Head } from '@inertiajs/react';
import { ArusTengah, CoastOrnament } from '@/components/home/ornaments';
import { Photo, PhotoCredit } from '@/components/home/photo';
import {
    AppLink,
    Container,
    Reveal,
    textLinkClass,
} from '@/components/home/primitives';
import { AjukanProduk } from '@/components/potensi/ajukan-produk';
import { Marketplace } from '@/components/potensi/marketplace';
import { potensiEkonomi } from '@/data/homepage';
import type { Produk } from '@/types/potensi';

const deskripsi =
    'Katalog produk UMKM warga Desa Marga Mulya. Cari produk, lihat detailnya, lalu pesan langsung ke penjual lewat WhatsApp.';

export default function Umkm({
    produk,
    kategoriProduk,
}: {
    produk: Produk[];
    kategoriProduk: string[];
}) {
    return (
        <>
            <Head title="UMKM Desa">
                <meta name="description" content={deskripsi} />
            </Head>

            <Marketplace produk={produk} kategori={kategoriProduk} />

            <AjukanProduk kategori={kategoriProduk} />

            <section
                aria-labelledby="potensi-ekonomi"
                className="relative overflow-hidden border-t border-stone bg-wash py-10 sm:py-14"
            >
                <CoastOrnament
                    shape={5}
                    corner="bottom-right"
                    tone="wash"
                    className="opacity-65"
                />
                <ArusTengah
                    variant={1}
                    tone="wash"
                    posisi="atas"
                    className="opacity-65"
                />
                <Container className="relative">
                    <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-x-14">
                        <Reveal as="figure" className="lg:col-span-5">
                            <Photo
                                image={potensiEkonomi.image}
                                sizes="(min-width: 1024px) 40vw, 100vw"
                                showTag
                                className="aspect-[4/3] rounded-xl"
                            />
                            <figcaption className="mt-3">
                                <PhotoCredit image={potensiEkonomi.image} />
                            </figcaption>
                        </Reveal>

                        <Reveal className="flex flex-col gap-8 lg:col-span-7">
                            <div className="flex max-w-[38rem] flex-col gap-3">
                                <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                                    {potensiEkonomi.eyebrow}
                                </p>
                                <h2
                                    id="potensi-ekonomi"
                                    className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.1] font-bold tracking-[-0.01em] text-balance text-navy"
                                >
                                    {potensiEkonomi.title}
                                </h2>
                                <p className="mm-muted text-[1.0625rem] leading-[1.65] text-ink-muted">
                                    {potensiEkonomi.description}
                                </p>
                            </div>

                            <ul className="grid gap-x-8 gap-y-6 sm:grid-cols-2">
                                {potensiEkonomi.items.map((item) => (
                                    <li
                                        key={item.id}
                                        className="flex flex-col gap-2 border-t-2 border-navy pt-4"
                                    >
                                        <h3 className="font-display text-[1.25rem] leading-snug font-bold text-navy">
                                            {item.title}
                                        </h3>
                                        <p className="text-[1rem] leading-[1.7] text-ink">
                                            {item.detail}
                                        </p>
                                        {item.link && (
                                            <AppLink
                                                href={item.link.href}
                                                className={textLinkClass(
                                                    'mt-1 self-start',
                                                )}
                                            >
                                                {item.link.label} →
                                            </AppLink>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </Reveal>
                    </div>
                </Container>
            </section>
        </>
    );
}
