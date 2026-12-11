import { Head, router, usePage } from '@inertiajs/react';
import Heading from '@/components/heading';
import { cn } from '@/lib/utils';

type Admin = {
    id: number;
    name: string;
    email: string;
    aktif: boolean;
    saya: boolean;
    terakhir_login: string | null;
    bergabung: string | null;
};

export default function KelolaAdminIndex({ daftar }: { daftar: Admin[] }) {
    const { errors } = usePage<{ errors: Record<string, string> }>().props;

    const ubah = (admin: Admin, aktif: boolean) => {
        if (
            !aktif &&
            !window.confirm(
                `Nonaktifkan ${admin.name}? Akun ini langsung keluar dari semua perangkat dan tidak bisa membuka CMS sampai diaktifkan lagi.`,
            )
        ) {
            return;
        }

        router.patch(
            `/admin/kelola-admin/${admin.id}`,
            { aktif },
            { preserveScroll: true },
        );
    };

    return (
        <>
            <Head title="Kelola admin" />
            <div className="p-4 md:p-6">
                <Heading
                    title="Kelola admin"
                    description="Akun yang boleh mengelola CMS desa. Admin yang dinonaktifkan tidak dihapus, jadi bisa diaktifkan lagi kapan saja."
                />

                {errors.aktif && (
                    <p
                        role="alert"
                        className="mb-4 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
                    >
                        {errors.aktif}
                    </p>
                )}

                <ul className="grid gap-3">
                    {daftar.map((admin) => (
                        <li
                            key={admin.id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
                        >
                            <div>
                                <p className="font-medium">
                                    {admin.name}
                                    {admin.saya && (
                                        <span className="ml-2 text-sm font-normal text-muted-foreground">
                                            (Anda)
                                        </span>
                                    )}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {admin.email}
                                    {admin.bergabung &&
                                        ` · Bergabung ${admin.bergabung}`}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {admin.terakhir_login
                                        ? `Login terakhir ${admin.terakhir_login}`
                                        : 'Belum pernah login'}
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                                <span
                                    className={cn(
                                        'rounded-full border px-3 py-1 text-xs font-medium',
                                        admin.aktif
                                            ? 'border-primary/40 bg-primary/10 text-primary'
                                            : 'text-muted-foreground',
                                    )}
                                >
                                    {admin.aktif ? 'Aktif' : 'Nonaktif'}
                                </span>
                                {!admin.saya && (
                                    <button
                                        type="button"
                                        onClick={() => ubah(admin, !admin.aktif)}
                                        className="h-9 rounded-md border px-3 text-sm font-medium hover:bg-accent"
                                    >
                                        {admin.aktif
                                            ? 'Nonaktifkan'
                                            : 'Aktifkan'}
                                    </button>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </>
    );
}

KelolaAdminIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Kelola admin', href: '/admin/kelola-admin' },
    ],
};
