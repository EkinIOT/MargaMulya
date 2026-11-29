import { Head } from '@inertiajs/react';
import { AnnouncementBar } from '@/components/home/announcement-bar';
import { Hero } from '@/components/home/hero';
import { HomeUpdates } from '@/components/home/home-updates';
import { InfoPesisir } from '@/components/home/info-pesisir';
import { JejakHijau } from '@/components/home/jejak-hijau';
import { OfficeInfo } from '@/components/home/office-info';
import { srcSet } from '@/components/home/photo';
import { ServiceGrid } from '@/components/home/service-grid';
import {
    TransparencyPreview,
    type JumlahPembangunan,
    type PembangunanBeranda,
} from '@/components/home/transparency-preview';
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
    pembangunan,
    jumlahPembangunan,
}: {
    produk: Produk[];
    jumlahProduk: number;
    destinasi: Destinasi[];
    jumlahDestinasi: number;
    pembangunan: PembangunanBeranda;
    jumlahPembangunan: JumlahPembangunan;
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
            <div className="border-t border-stone pt-10 sm:pt-12">
                <HomeUpdates />
            </div>
            <UmkmPreview produk={produk} jumlah={jumlahProduk} />
            <div className="pt-8 sm:pt-12">
                <WisataPreview destinasi={destinasi} jumlah={jumlahDestinasi} />
            </div>
            <InfoPesisir />
            <VillageStatistics />
            <JejakHijau />
            <TransparencyPreview
                pembangunan={pembangunan}
                jumlah={jumlahPembangunan}
            />
            <OfficeInfo />
        </>
    );
}
