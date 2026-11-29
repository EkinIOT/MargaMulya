import { Head } from '@inertiajs/react';
import { PageHeader } from '@/components/home/primitives';
import { PetaDesa } from '@/components/peta/peta-desa';
import type {
    KategoriDesa,
    TitikDesa,
    ZonaDesa,
} from '@/components/peta/peta-desa-tipe';

const deskripsi =
    'Peta Desa Marga Mulya: lokasi UMKM, wisata, fasilitas umum, ATM, tambatan perahu, dan titik evakuasi, serta zona rawan banjir rob dengan status Aman, Hati-hati, dan Bahaya.';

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
