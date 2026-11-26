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
    tempat: string;
    diterbitkan: boolean;
    dataContoh: boolean;
};

export default function AgendaIndex({ daftar }: { daftar: Baris[] }) {
    return (
        <>
            <Head title="Agenda" />
            <div className="p-4 md:p-6">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Agenda"
                        description="Tampil di Beranda (3 terdekat) dan tab Agenda. Agenda yang sudah lewat lebih dari 30 hari tidak ditampilkan."
                    />
                    <Button asChild>
                        <Link href="/admin/agenda/create">
                            <Plus />
                            Agenda baru
                        </Link>
                    </Button>
                </div>
                <TabelAdmin
                    baris={daftar}
                    dasarUrl="/admin/agenda"
                    namaBaris={(a) => a.judul}
                    kosong="Belum ada agenda. Pilih Agenda baru untuk membuat yang pertama."
                    kolom={[
                        {
                            judul: 'Kegiatan',
                            sel: (a) => (
                                <span className="font-medium">{a.judul}</span>
                            ),
                        },
                        {
                            judul: 'Tanggal',
                            sel: (a) => (
                                <span className="whitespace-nowrap text-muted-foreground">
                                    {tanggalIndonesia(a.tanggal)}
                                </span>
                            ),
                        },
                        { judul: 'Tempat', sel: (a) => a.tempat },
                        {
                            judul: 'Status',
                            sel: (a) => (
                                <StatusLencana
                                    diterbitkan={a.diterbitkan}
                                    dataContoh={a.dataContoh}
                                />
                            ),
                        },
                    ]}
                />
            </div>
        </>
    );
}

AgendaIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Agenda', href: '/admin/agenda' },
    ],
};
