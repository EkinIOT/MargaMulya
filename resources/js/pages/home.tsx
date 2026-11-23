import { Head } from '@inertiajs/react';
import { ClosingCta } from '@/components/home/closing-cta';
import { Hero } from '@/components/home/hero';
import { srcSet } from '@/components/home/photo';
import { JejakHijau } from '@/components/home/jejak-hijau';
import { LatestNews } from '@/components/home/latest-news';
import { MSMEShowcase } from '@/components/home/msme-showcase';
import { VillageDataPreview } from '@/components/home/village-data-preview';
import { VillagePotential } from '@/components/home/village-potential';
import { VillageStatistics } from '@/components/home/village-statistics';
import { hero } from '@/data/homepage';
import PublicLayout from '@/layouts/public-layout';

export default function Home() {
    return (
        <PublicLayout>
            <Head title="Beranda">
                <meta name="description" content={hero.description} />
                <meta name="theme-color" content="#F4F1E8" />
                <link
                    rel="preload"
                    as="image"
                    imageSrcSet={srcSet(hero.image)}
                    imageSizes="100vw"
                />
            </Head>

            <Hero />
            <VillageStatistics />
            <VillagePotential />
            <JejakHijau />
            <MSMEShowcase />
            <VillageDataPreview />
            <LatestNews />
            <ClosingCta />
        </PublicLayout>
    );
}
