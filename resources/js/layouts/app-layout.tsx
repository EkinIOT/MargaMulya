import { useEffect } from 'react';
import { FlashToast } from '@/components/admin/flash-toast';
import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
import { bacaUkuran, terapkanUkuran } from '@/lib/ukuran-admin';
import type { BreadcrumbItem } from '@/types';

export default function AppLayout({
    breadcrumbs = [],
    children,
}: {
    breadcrumbs?: BreadcrumbItem[];
    children: React.ReactNode;
}) {
    // Halaman admin dipakai perangkat desa dari berbagai usia, jadi semua
    // ukuran berbasis rem (teks, tombol, kolom isian, sidebar) dibesarkan.
    useEffect(() => {
        terapkanUkuran(bacaUkuran());

        return () => terapkanUkuran(null);
    }, []);

    return (
        <AppLayoutTemplate breadcrumbs={breadcrumbs}>
            {children}
            <FlashToast />
        </AppLayoutTemplate>
    );
}
