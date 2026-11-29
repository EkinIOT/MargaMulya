import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { DaftarAdmin } from '@/components/admin/daftar-admin';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';

type Baris = {
    id: number;
    nama: string;
    kategori: string;
    keterangan: string | null;
    alamat: string | null;
    urutan: number;
    diterbitkan: boolean;
    dataContoh: boolean;
};

export default function TitikPetaIndex({ daftar }: { daftar: Baris[] }) {
    return (
        <>
            <Head title="Titik di peta wisata" />
            <div className="p-4 md:p-6">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1 basis-80">
                        <Heading
                            title="Titik di peta wisata"
                            description="ATM, masjid, sekolah, UMKM, fasilitas umum, dan tambatan perahu di peta halaman Wisata. Destinasi wisata tidak perlu diisi di sini: peta mengambilnya dari menu Destinasi wisata."
                        />
                    </div>
                    <Button asChild>
                        <Link href="/admin/titik-peta/create">
                            <Plus />
                            Titik baru
                        </Link>
                    </Button>
                </div>
                <DaftarAdmin
                    daftar={daftar}
                    dasarUrl="/admin/titik-peta"
                    jenis="titik"
                    kosong="Belum ada titik. Pilih Titik baru untuk menambah yang pertama."
                    urlPublik="/wisata#peta"
                    judul={(d) => d.nama}
                    kategori={(d) => d.kategori}
                    teksCari={(d) =>
                        `${d.nama} ${d.kategori} ${d.alamat ?? ''} ${d.keterangan ?? ''}`
                    }
                    perluDilengkapi={() => null}
                    info={(d) => (
                        <>
                            <p>{d.kategori}</p>
                            {d.alamat && (
                                <p className="line-clamp-2">{d.alamat}</p>
                            )}
                        </>
                    )}
                />
            </div>
        </>
    );
}

TitikPetaIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Titik di peta wisata', href: '/admin/titik-peta' },
    ],
};
