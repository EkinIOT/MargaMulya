import { Head } from '@inertiajs/react';
import { JejakHijau } from '@/components/home/jejak-hijau';
import { PageHeader } from '@/components/home/primitives';
import { jejakHijau } from '@/data/homepage';

export default function JejakHijauPage() {
    return (
        <>
            <Head title="Jejak Hijau">
                <meta name="description" content={jejakHijau.description} />
            </Head>

            <PageHeader
                eyebrow={jejakHijau.eyebrow}
                title={`${jejakHijau.titleLines[0]} ${jejakHijau.titleLines[1]}`}
                description={jejakHijau.description}
            />

            <JejakHijau page />
        </>
    );
}
