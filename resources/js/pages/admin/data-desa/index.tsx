import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { StatusLencana, TabelAdmin } from '@/components/admin/tabel-admin';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';

type Baris = {
    id: number;
    kategori: string;
    judul: string;
    jumlahBaris: number;
    diterbitkan: boolean;
    dataContoh: boolean;
};

export default function DataDesaIndex({ daftar }: { daftar: Baris[] }) {
    return (
        <>
            <Head title="Data desa" />
            <div className="p-4 md:p-6">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Data desa"
                        description="Grafik yang tampil di Informasi Desa, tab Data. Tambah, ubah, sembunyikan, atau hapus kapan saja."
                    />
                    <Button asChild>
                        <Link href="/admin/data-desa/create">
                            <Plus />
                            Grafik baru
                        </Link>
                    </Button>
                </div>
                <TabelAdmin
                    baris={daftar}
                    dasarUrl="/admin/data-desa"
                    namaBaris={(k) => k.judul}
                    kosong="Belum ada data. Pilih Grafik baru untuk menambah yang pertama."
                    kolom={[
                        {
                            judul: 'Grafik',
                            sel: (k) => (
                                <div>
                                    <p className="font-medium">{k.judul}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {k.kategori}
                                    </p>
                                </div>
                            ),
                        },
                        { judul: 'Baris', sel: (k) => k.jumlahBaris },
                        {
                            judul: 'Tampil',
                            sel: (k) => (
                                <StatusLencana
                                    diterbitkan={k.diterbitkan}
                                    dataContoh={k.dataContoh}
                                />
                            ),
                        },
                    ]}
                />
            </div>
        </>
    );
}

DataDesaIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Data desa', href: '/admin/data-desa' },
    ],
};
