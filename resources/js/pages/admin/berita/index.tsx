import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import {
    StatusLencana,
    TabelAdmin,
    tanggalIndonesia,
} from '@/components/admin/tabel-admin';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';

type Baris = {
    id: number;
    judul: string;
    kategori: string;
    tanggal: string;
    diterbitkan: boolean;
    dataContoh: boolean;
};

export default function BeritaIndex({ daftar }: { daftar: Baris[] }) {
    return (
        <>
            <Head title="Berita" />
            <div className="p-4 md:p-6">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Berita"
                        description="Tampil di Beranda (3 terbaru) dan tab Berita di Informasi Desa."
                    />
                    <Button asChild>
                        <Link href="/admin/berita/create">
                            <Plus />
                            Berita baru
                        </Link>
                    </Button>
                </div>
                <TabelAdmin
                    baris={daftar}
                    dasarUrl="/admin/berita"
                    namaBaris={(b) => b.judul}
                    kosong="Belum ada berita. Pilih Berita baru untuk membuat yang pertama."
                    kolom={[
                        {
                            judul: 'Judul',
                            sel: (b) => (
                                <span className="font-medium">{b.judul}</span>
                            ),
                        },
                        { judul: 'Kategori', sel: (b) => b.kategori },
                        {
                            judul: 'Tanggal',
                            sel: (b) => (
                                <span className="whitespace-nowrap text-muted-foreground">
                                    {tanggalIndonesia(b.tanggal)}
                                </span>
                            ),
                        },
                        {
                            judul: 'Status',
                            sel: (b) => (
                                <StatusLencana
                                    diterbitkan={b.diterbitkan}
                                    dataContoh={b.dataContoh}
                                />
                            ),
                        },
                    ]}
                />
            </div>
        </>
    );
}

BeritaIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Berita', href: '/admin/berita' },
    ],
};
