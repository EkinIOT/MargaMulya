import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { FotoMini } from '@/components/admin/foto-mini';
import { StatusLencana, TabelAdmin } from '@/components/admin/tabel-admin';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';

type Baris = {
    id: number;
    nama: string;
    kategori: string;
    ringkasan: string;
    foto: string | null;
    gambar: string | null;
    adaTitik: boolean;
    urutan: number;
    diterbitkan: boolean;
    dataContoh: boolean;
};

export default function DestinasiWisataIndex({ daftar }: { daftar: Baris[] }) {
    return (
        <>
            <Head title="Destinasi wisata" />
            <div className="p-4 md:p-6">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Destinasi wisata"
                        description="Destinasi di halaman UMKM dan Wisata. Hanya destinasi yang titik koordinatnya diisi yang muncul sebagai penanda di peta."
                    />
                    <Button asChild>
                        <Link href="/admin/destinasi-wisata/create">
                            <Plus />
                            Destinasi baru
                        </Link>
                    </Button>
                </div>
                <TabelAdmin
                    baris={daftar}
                    dasarUrl="/admin/destinasi-wisata"
                    namaBaris={(d) => d.nama}
                    kosong="Belum ada destinasi. Pilih Destinasi baru untuk menambah yang pertama."
                    kolom={[
                        {
                            judul: 'Foto',
                            sel: (d) => (
                                <FotoMini foto={d.foto} gambar={d.gambar} />
                            ),
                        },
                        {
                            judul: 'Destinasi',
                            sel: (d) => (
                                <div className="flex flex-col gap-0.5">
                                    <span className="font-medium">
                                        {d.nama}
                                    </span>
                                    <span className="text-sm text-muted-foreground">
                                        {d.ringkasan}
                                    </span>
                                </div>
                            ),
                        },
                        { judul: 'Kategori', sel: (d) => d.kategori },
                        {
                            judul: 'Titik peta',
                            sel: (d) =>
                                d.adaTitik
                                    ? 'Sudah ditandai'
                                    : 'Belum ditandai',
                        },
                        { judul: 'Urutan', sel: (d) => d.urutan },
                        {
                            judul: 'Status',
                            sel: (d) => (
                                <StatusLencana
                                    diterbitkan={d.diterbitkan}
                                    dataContoh={d.dataContoh}
                                />
                            ),
                        },
                    ]}
                />
            </div>
        </>
    );
}

DestinasiWisataIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Destinasi wisata', href: '/admin/destinasi-wisata' },
    ],
};
