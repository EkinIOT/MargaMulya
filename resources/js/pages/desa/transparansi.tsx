import { Head } from '@inertiajs/react';
import {
    CaraMembaca,
    KomposisiAnggaran,
    RincianAnggaran,
    RingkasanEksekutif,
} from '@/components/home/budget';
import { KegiatanSection } from '@/components/home/kegiatan';
import type { KegiatanDesa } from '@/components/home/kegiatan';
import { PageHeader, SampleBadge } from '@/components/home/primitives';
import { transparency } from '@/data/homepage';

export default function Transparansi({
    kegiatan,
}: {
    kegiatan: KegiatanDesa[];
}) {
    return (
        <>
            <Head title="Transparansi APBDes">
                <meta name="description" content={transparency.description} />
            </Head>

            <PageHeader
                eyebrow={transparency.eyebrow}
                title={transparency.title}
                description={transparency.description}
                badge={transparency.isSample ? <SampleBadge /> : undefined}
            />

            <RingkasanEksekutif />
            <KomposisiAnggaran />
            <RincianAnggaran />
            <KegiatanSection kegiatan={kegiatan} />
            <CaraMembaca />
        </>
    );
}
