import { Head } from '@inertiajs/react';
import { NewsArchive } from '@/components/home/news-archive';
import { PageHeader } from '@/components/home/primitives';
import { newsIntro } from '@/data/homepage';

export default function Kegiatan() {
    return (
        <>
            <Head title="Kegiatan">
                <meta
                    name="description"
                    content="Kabar kegiatan lingkungan, UMKM, dan wisata di Desa Marga Mulya."
                />
            </Head>

            <PageHeader
                eyebrow="Kegiatan"
                title={newsIntro.title}
                description="Kabar kegiatan lingkungan, UMKM, dan wisata di Desa Marga Mulya. Setiap kabar mencantumkan sumber informasinya."
            />

            <NewsArchive />
        </>
    );
}
