import { Head } from '@inertiajs/react';
import { GalleryGrid } from '@/components/home/gallery-grid';
import { PageHeader } from '@/components/home/primitives';
import { galleryIntro } from '@/data/homepage';

export default function Galeri() {
    return (
        <>
            <Head title="Galeri">
                <meta name="description" content={galleryIntro.description} />
            </Head>

            <PageHeader
                ornament={2}
                eyebrow={galleryIntro.eyebrow}
                title={galleryIntro.title}
                description={galleryIntro.description}
            />

            <div className="mx-auto mb-10 w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
                <p className="max-w-[44rem] rounded-lg border-[1.5px] border-dashed border-navy bg-wash px-5 py-4 text-[0.9375rem] leading-relaxed text-ink">
                    {galleryIntro.note}
                </p>
            </div>

            <GalleryGrid />
        </>
    );
}
