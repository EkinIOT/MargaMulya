import { Head, Link } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { DaftarAdmin, Lencana } from '@/components/admin/daftar-admin';
import Heading from '@/components/heading';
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
    urutan: number;
    pengajuan: string | null;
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
                    <div className="min-w-0 flex-1 basis-80">
                        <Heading
                            title="Produk UMKM"
                            description="Produk di katalog UMKM Desa. Pengajuan warga tampil paling atas dan baru muncul di situs setelah Anda mencentang Tampilkan di situs."
                        />
                    </div>
                    <Button asChild>
                        <Link href="/admin/produk-umkm/create">
                            <Plus />
                            Produk baru
                        </Link>
                    </Button>
                </div>
                <DaftarAdmin
                    daftar={daftar}
                    dasarUrl="/admin/produk-umkm"
                    jenis="produk"
                    kosong="Belum ada produk. Pilih Produk baru untuk menambah yang pertama."
                    urlPublik="/umkm"
                    foto={(p) => ({ foto: p.foto, gambar: p.gambar })}
                    judul={(p) => p.nama}
                    kategori={(p) => p.kategori}
                    teksCari={(p) => `${p.nama} ${p.usaha ?? ''} ${p.kategori}`}
                    perluDilengkapi={(p) =>
                        p.adaWhatsapp
                            ? null
                            : 'Nomor WhatsApp belum diisi, tombol pesan belum aktif.'
                    }
                    lencanaTambahan={(p) =>
                        p.pengajuan === null ? null : (
                            <Lencana nada={p.diterbitkan ? 'hijau' : 'kuning'}>
                                {p.diterbitkan
                                    ? 'Dari warga'
                                    : 'Pengajuan warga, perlu ditinjau'}
                            </Lencana>
                        )
                    }
                    info={(p) => (
                        <>
                            <p>
                                {p.kategori}
                                {' · '}
                                {p.usaha ?? 'Nama usaha belum diisi'}
                            </p>
                            <p className="font-medium text-foreground">
                                {p.harga !== null
                                    ? `${rupiah(p.harga)}${p.satuanHarga ? ` ${p.satuanHarga}` : ''}`
                                    : 'Harga ditanyakan ke penjual'}
                            </p>
                        </>
                    )}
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
