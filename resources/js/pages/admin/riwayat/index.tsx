import { Head, Link, router } from '@inertiajs/react';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';

type Baris = {
    id: number;
    waktu: string;
    nama: string | null;
    aksi: string;
    target: string | null;
    keterangan: string | null;
    ip: string | null;
};

type Halaman = {
    data: Baris[];
    current_page: number;
    last_page: number;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};

type Filter = { aksi: string; pengguna: number | null };

const selectClass =
    'h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50';

export default function RiwayatIndex({
    baris,
    filter,
    daftarAksi,
    daftarAdmin,
    simpanHari,
}: {
    baris: Halaman;
    filter: Filter;
    daftarAksi: Record<string, string>;
    daftarAdmin: { id: number; name: string }[];
    simpanHari: number;
}) {
    const saring = (ubah: Partial<{ aksi: string; pengguna: string }>) => {
        const data = {
            aksi: filter.aksi,
            pengguna: filter.pengguna ? String(filter.pengguna) : '',
            ...ubah,
        };

        router.get(
            '/admin/riwayat',
            Object.fromEntries(Object.entries(data).filter(([, v]) => v)),
            { preserveState: true, preserveScroll: true },
        );
    };

    return (
        <>
            <Head title="Riwayat aktivitas" />
            <div className="p-4 md:p-6">
                <Heading
                    title="Riwayat aktivitas"
                    description={`Siapa mengubah apa di CMS dan siapa yang login. Riwayat disimpan ${simpanHari} hari. Kata sandi dan isi artikel tidak dicatat.`}
                />

                <div className="mb-4 flex flex-wrap gap-3">
                    <label className="grid gap-1 text-sm font-medium">
                        Jenis aksi
                        <select
                            className={selectClass}
                            value={filter.aksi}
                            onChange={(e) => saring({ aksi: e.target.value })}
                        >
                            <option value="">Semua</option>
                            {Object.entries(daftarAksi).map(([kunci, nama]) => (
                                <option key={kunci} value={kunci}>
                                    {nama}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="grid gap-1 text-sm font-medium">
                        Admin
                        <select
                            className={selectClass}
                            value={filter.pengguna ?? ''}
                            onChange={(e) =>
                                saring({ pengguna: e.target.value })
                            }
                        >
                            <option value="">Semua</option>
                            {daftarAdmin.map((a) => (
                                <option key={a.id} value={a.id}>
                                    {a.name}
                                </option>
                            ))}
                        </select>
                    </label>
                </div>

                {baris.data.length === 0 ? (
                    <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                        Belum ada aktivitas yang cocok.
                    </p>
                ) : (
                    <div className="overflow-x-auto rounded-lg border">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/50 text-muted-foreground">
                                <tr>
                                    <th className="px-3 py-2 font-medium">
                                        Waktu
                                    </th>
                                    <th className="px-3 py-2 font-medium">
                                        Admin
                                    </th>
                                    <th className="px-3 py-2 font-medium">
                                        Aksi
                                    </th>
                                    <th className="px-3 py-2 font-medium">
                                        Target
                                    </th>
                                    <th className="px-3 py-2 font-medium">
                                        IP
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {baris.data.map((b) => (
                                    <tr key={b.id} className="border-t align-top">
                                        <td className="px-3 py-2 whitespace-nowrap">
                                            {b.waktu}
                                        </td>
                                        <td className="px-3 py-2">
                                            {b.nama ?? '-'}
                                        </td>
                                        <td className="px-3 py-2">
                                            <Badge
                                                variant={
                                                    b.aksi === 'login_gagal' ||
                                                    b.aksi === 'hapus' ||
                                                    b.aksi === 'admin_nonaktif'
                                                        ? 'destructive'
                                                        : 'outline'
                                                }
                                            >
                                                {daftarAksi[b.aksi] ?? b.aksi}
                                            </Badge>
                                        </td>
                                        <td className="px-3 py-2">
                                            {b.target ?? '-'}
                                            {b.keterangan && (
                                                <span className="block text-xs text-muted-foreground">
                                                    {b.keterangan}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                                            {b.ip ?? '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
                    <span>
                        Halaman {baris.current_page} dari {baris.last_page} ·{' '}
                        {baris.total} catatan
                    </span>
                    <span className="flex gap-3">
                        {baris.prev_page_url && (
                            <Link
                                href={baris.prev_page_url}
                                preserveScroll
                                className="underline underline-offset-2"
                            >
                                Sebelumnya
                            </Link>
                        )}
                        {baris.next_page_url && (
                            <Link
                                href={baris.next_page_url}
                                preserveScroll
                                className="underline underline-offset-2"
                            >
                                Berikutnya
                            </Link>
                        )}
                    </span>
                </div>
            </div>
        </>
    );
}

RiwayatIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Riwayat aktivitas', href: '/admin/riwayat' },
    ],
};
