import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { FotoMini } from '@/components/admin/foto-mini';
import { StatusLencana, TabelAdmin } from '@/components/admin/tabel-admin';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';

type Baris = {
    id: number;
    media_id: number | null;
    gambar: string | null;
    kategori: string;
    keterangan: string;
    urutan: number;
    diterbitkan: boolean;
};

export default function GaleriIndex({ daftar }: { daftar: Baris[] }) {
    return (
        <>
            <Head title="Galeri foto" />
            <div className="p-4 md:p-6">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Galeri foto"
                        description="Foto di halaman Galeri, diurutkan dari angka urutan terkecil."
                    />
                    <Button asChild>
                        <Link href="/admin/galeri/create">
                            <Plus />
                            Foto baru
                        </Link>
                    </Button>
                </div>
                <TabelAdmin
                    baris={daftar}
                    dasarUrl="/admin/galeri"
                    namaBaris={(g) => g.keterangan}
                    kosong="Belum ada foto. Pilih Foto baru untuk menambah yang pertama."
                    kolom={[
                        {
                            judul: 'Foto',
                            sel: (g) => (
                                <FotoMini
                                    foto={g.media_id ? `/media/${g.media_id}` : null}
                                    gambar={g.gambar}
                                />
                            ),
                        },
                        {
                            judul: 'Keterangan',
                            sel: (g) => (
                                <span className="font-medium">
                                    {g.keterangan}
                                </span>
                            ),
                        },
                        { judul: 'Kategori', sel: (g) => g.kategori },
                        { judul: 'Urutan', sel: (g) => g.urutan },
                        {
                            judul: 'Status',
                            sel: (g) => (
                                <StatusLencana diterbitkan={g.diterbitkan} />
                            ),
                        },
                    ]}
                />
            </div>
        </>
    );
}

GaleriIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Galeri foto', href: '/admin/galeri' },
    ],
};
