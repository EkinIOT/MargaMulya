import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { StatusLencana, TabelAdmin } from '@/components/admin/tabel-admin';
import { formatRupiah } from '@/components/home/primitives';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';

type Baris = {
    id: number;
    judul: string;
    bidang: string;
    anggaran: number;
    realisasi: number;
    status: string;
    jumlahFoto: number;
    diterbitkan: boolean;
    dataContoh: boolean;
};

const NAMA_STATUS: Record<string, string> = {
    direncanakan: 'Direncanakan',
    berjalan: 'Berjalan',
    selesai: 'Selesai',
};

export default function KegiatanIndex({ daftar }: { daftar: Baris[] }) {
    return (
        <>
            <Head title="Kegiatan dan bukti" />
            <div className="p-4 md:p-6">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Kegiatan dan bukti"
                        description="Kegiatan desa beserta foto dokumentasinya. Tampil di halaman Transparansi."
                    />
                    <Button asChild>
                        <Link href="/admin/kegiatan/create">
                            <Plus />
                            Kegiatan baru
                        </Link>
                    </Button>
                </div>
                <TabelAdmin
                    baris={daftar}
                    dasarUrl="/admin/kegiatan"
                    namaBaris={(k) => k.judul}
                    kosong="Belum ada kegiatan. Pilih Kegiatan baru untuk menambah yang pertama."
                    kolom={[
                        {
                            judul: 'Kegiatan',
                            sel: (k) => (
                                <div>
                                    <p className="font-medium">{k.judul}</p>
                                    <p className="text-sm text-muted-foreground">
                                        {k.bidang}
                                    </p>
                                </div>
                            ),
                        },
                        {
                            judul: 'Status',
                            sel: (k) => NAMA_STATUS[k.status] ?? k.status,
                        },
                        {
                            judul: 'Realisasi',
                            sel: (k) => (
                                <span className="tabular-nums">
                                    {formatRupiah(k.realisasi)} dari{' '}
                                    {formatRupiah(k.anggaran)}
                                </span>
                            ),
                        },
                        {
                            judul: 'Foto',
                            sel: (k) => (k.jumlahFoto > 0 ? k.jumlahFoto : '-'),
                        },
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

KegiatanIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Kegiatan dan bukti', href: '/admin/kegiatan' },
    ],
};
