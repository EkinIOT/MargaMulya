import { Head, Link, router } from '@inertiajs/react';
import Heading from '@/components/heading';
import { cn } from '@/lib/utils';

type Baris = {
    id: number;
    nama: string | null;
    kontak: string | null;
    kategori: string;
    pesan: string;
    status: 'baru' | 'ditinjau' | 'selesai';
    diterima: string | null;
};

type Halaman = {
    data: Baris[];
    links: { url: string | null; label: string; active: boolean }[];
    total: number;
};

/** Label bawaan paginator Laravel memuat entitas HTML dan teks Inggris. */
function labelHalaman(label: string) {
    return label
        .replace('&laquo;', '«')
        .replace('&raquo;', '»')
        .replace('Previous', 'Sebelumnya')
        .replace('Next', 'Berikutnya')
        .trim();
}

const STATUS = [
    { nilai: 'baru', label: 'Baru' },
    { nilai: 'ditinjau', label: 'Ditinjau' },
    { nilai: 'selesai', label: 'Selesai' },
] as const;

export default function AspirasiIndex({
    daftar,
    status,
}: {
    daftar: Halaman;
    status: string | null;
}) {
    const tab = [{ nilai: null, label: 'Semua' }, ...STATUS];

    return (
        <>
            <Head title="Kotak aspirasi" />
            <div className="p-4 md:p-6">
                <Heading
                    title="Kotak aspirasi"
                    description="Usulan, laporan, dan pertanyaan dari warga lewat halaman Kontak. Nama dan kontak hanya terlihat oleh admin."
                />

                <nav aria-label="Saring status" className="mb-4 flex gap-2">
                    {tab.map((item) => (
                        <Link
                            key={item.label}
                            href={
                                item.nilai
                                    ? `/admin/aspirasi?status=${item.nilai}`
                                    : '/admin/aspirasi'
                            }
                            className={cn(
                                'rounded-md border px-3 py-1.5 text-sm font-medium',
                                status === item.nilai
                                    ? 'border-primary bg-primary text-primary-foreground'
                                    : 'hover:bg-accent',
                            )}
                            aria-current={
                                status === item.nilai ? 'page' : undefined
                            }
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>

                {daftar.data.length === 0 ? (
                    <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                        Belum ada aspirasi di sini.
                    </p>
                ) : (
                    <ul className="grid gap-3">
                        {daftar.data.map((baris) => (
                            <li
                                key={baris.id}
                                className="rounded-lg border p-4"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <p className="font-medium">
                                            {baris.nama || 'Tanpa nama'}
                                            <span className="ml-2 text-sm font-normal text-muted-foreground">
                                                {baris.kontak || 'Tanpa kontak'}
                                            </span>
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {baris.kategori}
                                            {baris.diterima &&
                                                ` · ${baris.diterima}`}
                                        </p>
                                    </div>
                                    <label className="flex items-center gap-2 text-sm">
                                        <span className="text-muted-foreground">
                                            Status
                                        </span>
                                        <select
                                            value={baris.status}
                                            onChange={(event) =>
                                                router.patch(
                                                    `/admin/aspirasi/${baris.id}`,
                                                    {
                                                        status: event.target
                                                            .value,
                                                    },
                                                    { preserveScroll: true },
                                                )
                                            }
                                            className="h-9 rounded-md border bg-transparent px-2 text-sm"
                                        >
                                            {STATUS.map((item) => (
                                                <option
                                                    key={item.nilai}
                                                    value={item.nilai}
                                                >
                                                    {item.label}
                                                </option>
                                            ))}
                                        </select>
                                    </label>
                                </div>
                                <p className="mt-3 text-sm leading-relaxed whitespace-pre-line">
                                    {baris.pesan}
                                </p>
                            </li>
                        ))}
                    </ul>
                )}

                {daftar.links.length > 3 && (
                    <nav
                        aria-label="Halaman"
                        className="mt-6 flex flex-wrap gap-1.5"
                    >
                        {daftar.links.map((link, index) =>
                            link.url ? (
                                <Link
                                    key={index}
                                    href={link.url}
                                    className={cn(
                                        'rounded-md border px-3 py-1.5 text-sm',
                                        link.active
                                            ? 'border-primary bg-primary text-primary-foreground'
                                            : 'hover:bg-accent',
                                    )}
                                >
                                    {labelHalaman(link.label)}
                                </Link>
                            ) : (
                                <span
                                    key={index}
                                    className="rounded-md border px-3 py-1.5 text-sm text-muted-foreground opacity-50"
                                >
                                    {labelHalaman(link.label)}
                                </span>
                            ),
                        )}
                    </nav>
                )}
            </div>
        </>
    );
}

AspirasiIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Kotak aspirasi', href: '/admin/aspirasi' },
    ],
};
