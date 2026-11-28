import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { DaftarAdmin, Lencana } from '@/components/admin/daftar-admin';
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
                    <div className="min-w-0 flex-1 basis-80">
                        <Heading
                            title="Destinasi wisata"
                            description="Destinasi di halaman Wisata Desa. Peta hanya tampil bila ada destinasi yang titik koordinatnya diisi."
                        />
                    </div>
                    <Button asChild>
                        <Link href="/admin/destinasi-wisata/create">
                            <Plus />
                            Destinasi baru
                        </Link>
                    </Button>
                </div>
                <DaftarAdmin
                    daftar={daftar}
                    dasarUrl="/admin/destinasi-wisata"
                    jenis="destinasi"
                    kosong="Belum ada destinasi. Pilih Destinasi baru untuk menambah yang pertama."
                    urlPublik="/wisata"
                    foto={(d) => ({ foto: d.foto, gambar: d.gambar })}
                    judul={(d) => d.nama}
                    kategori={(d) => d.kategori}
                    teksCari={(d) => `${d.nama} ${d.kategori} ${d.ringkasan}`}
                    perluDilengkapi={(d) =>
                        d.adaTitik
                            ? null
                            : 'Titik peta belum ditandai, destinasi belum muncul di peta.'
                    }
                    lencanaTambahan={(d) =>
                        d.adaTitik ? (
                            <Lencana nada="hijau">Ada di peta</Lencana>
                        ) : null
                    }
                    info={(d) => (
                        <>
                            <p>{d.kategori}</p>
                            <p className="line-clamp-2">{d.ringkasan}</p>
                        </>
                    )}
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
