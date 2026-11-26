import { Head } from '@inertiajs/react';
import {
    PengumumanForm,
    type PengumumanData,
} from '@/components/admin/pengumuman-form';
import Heading from '@/components/heading';

export default function PengumumanFormPage({
    pengumuman,
}: {
    pengumuman: PengumumanData | null;
}) {
    const judul = pengumuman ? 'Ubah pengumuman' : 'Pengumuman baru';

    return (
        <>
            <Head title={judul} />
            <div className="p-4 md:p-6">
                <Heading
                    title={judul}
                    description="Pengumuman tampil di bar Beranda, tab Pengumuman, dan pop-up bila dipilih."
                />
                <PengumumanForm pengumuman={pengumuman} />
            </div>
        </>
    );
}

PengumumanFormPage.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Pengumuman', href: '/admin/pengumuman' },
    ],
};
