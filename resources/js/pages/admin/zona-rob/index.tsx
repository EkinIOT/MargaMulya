import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { DaftarAdmin, Lencana } from '@/components/admin/daftar-admin';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';

type Baris = {
    id: number;
    nama: string;
    keterangan: string | null;
    ambang: number | null;
    dasar: string | null;
    urutan: number;
    diterbitkan: boolean;
    dataContoh: boolean;
};

export default function ZonaRobIndex({ daftar }: { daftar: Baris[] }) {
    return (
        <>
            <Head title="Zona rawan rob" />
            <div className="p-4 md:p-6">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1 basis-80">
                        <Heading
                            title="Zona rawan rob"
                            description="Wilayah yang pernah atau berpotensi tergenang rob. Warna zona di Peta Desa (Aman, Hati-hati, Bahaya) dihitung dari ambang genangan yang Anda isi di sini. Zona tanpa ambang tampil abu-abu, tidak pernah hijau."
                        />
                    </div>
                    <Button asChild>
                        <Link href="/admin/zona-rob/create">
                            <Plus />
                            Zona baru
                        </Link>
                    </Button>
                </div>
                <DaftarAdmin
                    daftar={daftar}
                    dasarUrl="/admin/zona-rob"
                    jenis="zona"
                    kosong="Belum ada zona. Pilih Zona baru, lalu gambar batasnya di peta."
                    urlPublik="/peta-desa"
                    judul={(d) => d.nama}
                    kategori={() => 'Zona rawan rob'}
                    teksCari={(d) => `${d.nama} ${d.keterangan ?? ''}`}
                    perluDilengkapi={(d) =>
                        d.ambang === null
                            ? 'Ambang genangan belum diisi, zona tampil abu-abu "Belum dinilai".'
                            : null
                    }
                    lencanaTambahan={(d) =>
                        d.ambang !== null ? (
                            <Lencana nada="hijau">Ambang terisi</Lencana>
                        ) : null
                    }
                    info={(d) => (
                        <>
                            <p>
                                {d.ambang === null
                                    ? 'Ambang belum diisi'
                                    : `Ambang ${String(d.ambang).replace('.', ',')} m`}
                            </p>
                            {d.dasar && (
                                <p className="line-clamp-2">{d.dasar}</p>
                            )}
                        </>
                    )}
                />
            </div>
        </>
    );
}

ZonaRobIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Zona rawan rob', href: '/admin/zona-rob' },
    ],
};
