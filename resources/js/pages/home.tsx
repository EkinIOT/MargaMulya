import { Head } from '@inertiajs/react';
import { AnnouncementBar } from '@/components/home/announcement-bar';
import { Hero } from '@/components/home/hero';
import { HomeUpdates } from '@/components/home/home-updates';
import { JejakHijau } from '@/components/home/jejak-hijau';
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
            <Hero />
            <ServiceGrid />
            <div className="pt-16 sm:pt-20">
                <VillageStatistics />
            </div>
            <div className="border-t border-stone pt-16 sm:pt-20">
                <HomeUpdates />
            </div>
            <UmkmPreview produk={produk} jumlah={jumlahProduk} />
            <div className="pt-12 sm:pt-16">
                <WisataPreview destinasi={destinasi} jumlah={jumlahDestinasi} />
            </div>
            <JejakHijau />
            <TransparencyPreview />
            <OfficeInfo />
        </>
    );
}
