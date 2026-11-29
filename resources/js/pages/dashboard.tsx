import { Head, Link } from '@inertiajs/react';
import { Inbox, Megaphone, TriangleAlert } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { dashboard } from '@/routes';

type Ringkasan = {
    aspirasiBaru: number;
    aspirasiTotal: number;
    pengumumanTampil: number;
    pengumumanPopup: number;
};

/** Modul CMS yang bisa dikelola admin. */
const MODUL = [
    { nama: 'Pengumuman', href: '/admin/pengumuman' },
    { nama: 'Kotak aspirasi', href: '/admin/aspirasi' },
    { nama: 'Berita', href: '/admin/berita' },
    { nama: 'Agenda', href: '/admin/agenda' },
    { nama: 'Galeri foto', href: '/admin/galeri' },
    { nama: 'Profil desa dan perangkat', href: '/admin/profil' },
    { nama: 'Kontak desa', href: '/admin/kontak' },
    {
        nama: 'Kegiatan dan bukti transparansi',
        href: '/admin/kegiatan',
    },
    { nama: 'Data desa (grafik)', href: '/admin/data-desa' },
    { nama: 'Ringkasan APBDes', href: '/admin/apbdes' },
    { nama: 'Produk UMKM', href: '/admin/produk-umkm' },
    { nama: 'Destinasi wisata', href: '/admin/destinasi-wisata' },
] as const;

function Kartu({
    ikon: Ikon,
    judul,
    angka,
    keterangan,
    href,
}: {
    ikon: LucideIcon;
    judul: string;
    angka: number;
    keterangan: string;
    href: string;
}) {
    return (
        <Link
            href={href}
            className="rounded-xl border p-5 transition-colors hover:bg-accent"
        >
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Ikon className="size-4" aria-hidden="true" />
                {judul}
            </div>
            <p className="mt-2 text-3xl font-semibold tabular-nums">{angka}</p>
            <p className="mt-1 text-sm text-muted-foreground">{keterangan}</p>
        </Link>
    );
}

export default function Dashboard({ ringkasan }: { ringkasan: Ringkasan }) {
    return (
        <>
            <Head title="Dashboard" />
            <div className="grid gap-8 p-4 md:p-6">
                <Heading
                    title="Dashboard admin"
                    description="Kelola isi situs Desa Marga Mulya. Perubahan langsung tampil di situs publik."
                />

                <div className="grid gap-4 md:grid-cols-3">
                    <Kartu
                        ikon={Inbox}
                        judul="Aspirasi baru"
                        angka={ringkasan.aspirasiBaru}
                        keterangan={`Dari ${ringkasan.aspirasiTotal} aspirasi yang masuk`}
                        href="/admin/aspirasi?status=baru"
                    />
                    <Kartu
                        ikon={Megaphone}
                        judul="Pengumuman tampil"
                        angka={ringkasan.pengumumanTampil}
                        keterangan="Terbit dan dalam jadwal tampil"
                        href="/admin/pengumuman"
                    />
                    <Kartu
                        ikon={TriangleAlert}
                        judul="Pop-up darurat aktif"
                        angka={ringkasan.pengumumanPopup}
                        keterangan="Muncul sekali per kunjungan"
                        href="/admin/pengumuman"
                    />
                </div>

                <section aria-labelledby="modul">
                    <h3 id="modul" className="mb-3 font-medium">
                        Modul CMS
                    </h3>
                    <ul className="grid gap-2 sm:grid-cols-2">
                        {MODUL.map((modul) => (
                            <li
                                key={modul.nama}
                                className="flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm"
                            >
                                <Link
                                    href={modul.href}
                                    className="font-medium underline-offset-4 hover:underline"
                                >
                                    {modul.nama}
                                </Link>
                                <Badge>Aktif</Badge>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
