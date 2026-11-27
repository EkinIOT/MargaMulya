import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { FotoMini } from '@/components/admin/foto-mini';
import { StatusLencana, TabelAdmin } from '@/components/admin/tabel-admin';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type Baris = {
    id: number;
    nama: string;
    kategori: string;
    usaha: string | null;
    harga: number | null;
    satuanHarga: string | null;
    foto: string | null;
    gambar: string | null;
    adaWhatsapp: boolean;
    unggulan: boolean;
    urutan: number;
    diterbitkan: boolean;
    dataContoh: boolean;
};

const rupiah = (n: number) => `Rp${n.toLocaleString('id-ID')}`;

export default function ProdukUmkmIndex({ daftar }: { daftar: Baris[] }) {
    return (
        <>
            <Head title="Produk UMKM" />
            <div className="p-4 md:p-6">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Produk UMKM"
                        description="Produk di katalog UMKM Desa. Produk unggulan tampil paling awal dengan label Unggulan, lalu diurutkan dari angka urutan terkecil."
                    />
                    <Button asChild>
                        <Link href="/admin/produk-umkm/create">
                            <Plus />
                            Produk baru
                        </Link>
                    </Button>
                </div>
                <TabelAdmin
                    baris={daftar}
                    dasarUrl="/admin/produk-umkm"
                    namaBaris={(p) => p.nama}
                    kosong="Belum ada produk. Pilih Produk baru untuk menambah yang pertama."
                    kolom={[
                        {
                            judul: 'Foto',
                            sel: (p) => (
                                <FotoMini foto={p.foto} gambar={p.gambar} />
                            ),
                        },
                        {
                            judul: 'Produk',
                            sel: (p) => (
                                <div className="flex flex-col gap-0.5">
                                    <span className="font-medium">
                                        {p.nama}
                                    </span>
                                    <span className="text-sm text-muted-foreground">
                                        {p.usaha ?? 'Nama usaha belum diisi'}
                                    </span>
                                </div>
                            ),
                        },
                        { judul: 'Kategori', sel: (p) => p.kategori },
                        {
                            judul: 'Harga',
                            sel: (p) =>
                                p.harga !== null
                                    ? `${rupiah(p.harga)}${p.satuanHarga ? ` ${p.satuanHarga}` : ''}`
                                    : '-',
                        },
                        {
                            judul: 'WhatsApp',
                            sel: (p) =>
                                p.adaWhatsapp ? 'Terisi' : 'Belum diisi',
                        },
                        { judul: 'Urutan', sel: (p) => p.urutan },
                        {
                            judul: 'Status',
                            sel: (p) => (
                                <div className="flex flex-wrap gap-1.5">
                                    <StatusLencana
                                        diterbitkan={p.diterbitkan}
                                        dataContoh={p.dataContoh}
                                    />
                                    {p.unggulan && (
                                        <Badge variant="secondary">
                                            Unggulan
                                        </Badge>
                                    )}
                                </div>
                            ),
                        },
                    ]}
                />
            </div>
        </>
    );
}

ProdukUmkmIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Produk UMKM', href: '/admin/produk-umkm' },
    ],
};
