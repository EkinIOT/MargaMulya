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

/** Modul CMS dan keadaannya. Yang belum dibuat masih memakai Data Contoh di situs. */
const MODUL = [
    { nama: 'Pengumuman', href: '/admin/pengumuman', siap: true },
    { nama: 'Kotak aspirasi', href: '/admin/aspirasi', siap: true },
    { nama: 'Berita', href: '/admin/berita', siap: true },
    { nama: 'Agenda', href: '/admin/agenda', siap: true },
    { nama: 'Galeri foto', href: '/admin/galeri', siap: true },
    { nama: 'Profil desa dan perangkat', href: '/admin/profil', siap: true },
    { nama: 'Kontak desa', href: '/admin/kontak', siap: true },
    {
        nama: 'Kegiatan dan bukti transparansi',
        href: '/admin/kegiatan',
        siap: true,
    },
    { nama: 'Data desa (grafik)', href: '/admin/data-desa', siap: true },
    { nama: 'Ringkasan APBDes', siap: false },
    { nama: 'Produk UMKM', href: '/admin/produk-umkm', siap: true },
    { nama: 'Destinasi wisata', href: '/admin/destinasi-wisata', siap: true },
    { nama: 'Titik di Peta Desa', href: '/admin/titik-peta', siap: true },
    { nama: 'Zona rawan rob', href: '/admin/zona-rob', siap: true },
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
                                {'href' in modul ? (
                                    <Link
                                        href={modul.href}
                                        className="font-medium underline-offset-4 hover:underline"
                                    >
                                        {modul.nama}
                                    </Link>
                                ) : (
                                    <span>{modul.nama}</span>
                                )}
                                <Badge
                                    variant={modul.siap ? 'default' : 'outline'}
                                >
                                    {modul.siap ? 'Aktif' : 'Belum dibuat'}
                                </Badge>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-3 text-sm text-muted-foreground">
                        Modul yang belum dibuat masih memakai Data Contoh di
                        situs publik.
                    </p>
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
