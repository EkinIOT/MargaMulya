import { Head } from '@inertiajs/react';
import { AnnouncementBar } from '@/components/home/announcement-bar';
import { Hero } from '@/components/home/hero';
import { HomeUpdates } from '@/components/home/home-updates';
import { JejakHijau } from '@/components/home/jejak-hijau';
import { CoastOrnament } from '@/components/home/ornaments';
import { OfficeInfo } from '@/components/home/office-info';
import { srcSet } from '@/components/home/photo';
import { ServiceGrid } from '@/components/home/service-grid';
import { TransparencyPreview } from '@/components/home/transparency-preview';
import { UmkmPreview } from '@/components/home/umkm-preview';
import { WisataPreview } from '@/components/home/wisata-preview';
import { VillageStatistics } from '@/components/home/village-statistics';
import { hero } from '@/data/homepage';
import type { Destinasi, Produk } from '@/types/potensi';

export default function Home({
    produk,
    jumlahProduk,
    destinasi,
    jumlahDestinasi,
}: {
    produk: Produk[];
    jumlahProduk: number;
    destinasi: Destinasi[];
    jumlahDestinasi: number;
}) {
    return (
        <>
            <Head title="Beranda">
                <meta name="description" content={hero.description} />
                <meta name="theme-color" content="#244638" />
                <link
                    rel="preload"
                    as="image"
                    imageSrcSet={srcSet(hero.image)}
                    imageSizes="100vw"
                />
            </Head>

            <AnnouncementBar />
            <div className="relative">
                <CoastOrnament shape={2} corner="top-left" />
                <CoastOrnament shape={6} corner="bottom-right" />
                <Hero />
            </div>
            <ServiceGrid />
            <div className="bg-wash pt-16 sm:pt-20">
                <VillageStatistics />
            </div>
            <div className="border-t border-stone bg-white pt-16 sm:pt-20">
                <HomeUpdates />
            </div>
            <div className="pt-16 sm:pt-20">
                <WisataPreview destinasi={destinasi} jumlah={jumlahDestinasi} />
            </div>
            <JejakHijau />
            <UmkmPreview produk={produk} jumlah={jumlahProduk} />
            <TransparencyPreview />
            <OfficeInfo />
        </>
    );
}
