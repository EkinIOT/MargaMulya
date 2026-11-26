import { Head } from '@inertiajs/react';
import { AnnouncementBar } from '@/components/home/announcement-bar';
import { Hero } from '@/components/home/hero';
import { HomeUpdates } from '@/components/home/home-updates';
import { JejakHijau } from '@/components/home/jejak-hijau';
import { MSMEShowcase } from '@/components/home/msme-showcase';
import { OfficeInfo } from '@/components/home/office-info';
import { srcSet } from '@/components/home/photo';
import { ServiceGrid } from '@/components/home/service-grid';
import { TransparencyPreview } from '@/components/home/transparency-preview';
import { VillagePotential } from '@/components/home/village-potential';
import { VillageStatistics } from '@/components/home/village-statistics';
import { hero } from '@/data/homepage';

export default function Home() {
    return (
        <>
            <Head title="Beranda">
                <meta name="description" content={hero.description} />
                <meta name="theme-color" content="#193B50" />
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
            <div className="border-y border-stone bg-wash pt-16 sm:pt-20">
                <HomeUpdates />
            </div>
            <div className="pt-16 sm:pt-20">
                <VillagePotential />
            </div>
            <JejakHijau />
            <MSMEShowcase />
            <TransparencyPreview />
            <OfficeInfo />
        </>
    );
}
