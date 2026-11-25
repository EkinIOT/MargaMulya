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
                    imageSizes="(min-width: 1024px) 45vw, 100vw"
                />
            </Head>

            <AnnouncementBar />
            <div className="mm-waves border-b border-stone bg-wash">
                <Hero />
                <VillageStatistics />
            </div>
            <div className="pt-16 sm:pt-20">
                <HomeUpdates />
            </div>
            <div className="border-y border-stone bg-wash pt-16 sm:pt-20">
                <VillagePotential />
            </div>
            <JejakHijau />
            <MSMEShowcase />
            <ClosingCta />
        </>
    );
}
