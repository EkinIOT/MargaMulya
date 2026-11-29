import { Head } from '@inertiajs/react';
import { PageHeader } from '@/components/home/primitives';
import { PetaDesa } from '@/components/peta/peta-desa';
import type {
    KategoriDesa,
    TitikDesa,
    ZonaDesa,
} from '@/components/peta/peta-desa-tipe';

const deskripsi = 'Lokasi penting dan zona rawan rob di Marga Mulya.';

export default function PetaDesaHalaman({
    titik,
    zona,
    kategori,
    pusat,
}: {
    titik: TitikDesa[];
    zona: ZonaDesa[];
    kategori: KategoriDesa[];
    pusat: [number, number];
}) {
    return (
        <>
            <Head title="Peta Desa">
                <meta name="description" content={deskripsi} />
            </Head>

            <PageHeader
                ornament={4}
                eyebrow="Peta Desa"
                title="Peta Desa Marga Mulya"
                description={deskripsi}
            />

            <div id="peta-desa-atas" className="scroll-mt-20" />
            <PetaDesa
                titik={titik}
                zona={zona}
                kategori={kategori}
                pusat={pusat}
            />
        </>
    );
}
