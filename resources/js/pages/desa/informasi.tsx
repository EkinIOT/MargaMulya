import { Head } from '@inertiajs/react';
import { VillageDataPreview } from '@/components/home/village-data-preview';
import { VillageStatistics } from '@/components/home/village-statistics';
import { PageHeader, SampleBadge } from '@/components/home/primitives';
import { villageDataIntro } from '@/data/homepage';

export default function Informasi() {
    return (
        <>
            <Head title="Informasi Desa">
                <meta
                    name="description"
                    content={villageDataIntro.description}
                />
            </Head>

            <PageHeader
                eyebrow="Informasi Desa"
                title={villageDataIntro.title}
                description="Angka resmi yang sudah terverifikasi ada di bagian atas. Grafik di bawahnya memakai Data Contoh sampai Pemerintah Desa menyerahkan data resmi."
                badge={<SampleBadge>Grafik: Data Contoh</SampleBadge>}
            />

            <VillageStatistics />
            <VillageDataPreview page />
        </>
    );
}
