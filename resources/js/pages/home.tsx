import { Head } from '@inertiajs/react';
import { AnnouncementBar } from '@/components/home/announcement-bar';
import { ClosingCta } from '@/components/home/closing-cta';
import { Hero } from '@/components/home/hero';
import { HomeUpdates } from '@/components/home/home-updates';
import { JejakHijau } from '@/components/home/jejak-hijau';
import { MSMEShowcase } from '@/components/home/msme-showcase';
import { srcSet } from '@/components/home/photo';
import { VillagePotential } from '@/components/home/village-potential';
import { VillageStatistics } from '@/components/home/village-statistics';
import { hero } from '@/data/homepage';

export default function Home() {
    return (
        <>
            <Head title="Beranda">
                <meta name="description" content={hero.description} />
                <meta name="theme-color" content="#FFFFFF" />
                <link
                    rel="preload"
                    as="image"
                    imageSrcSet={srcSet(hero.image)}
                    imageSizes="100vw"
                />
            </Head>

            <AnnouncementBar />
            <Hero />
            <div className="pt-12 sm:pt-14">
                <VillageStatistics />
            </div>
            <HomeUpdates />
            <div className="border-y border-stone bg-wash pt-16 sm:pt-20">
                <VillagePotential />
            </div>
            <JejakHijau />
            <MSMEShowcase />
            <ClosingCta />
        </>
    );
}
