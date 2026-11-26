import { useEffect } from 'react';
import { FlashToast } from '@/components/admin/flash-toast';
import AppLayoutTemplate from '@/layouts/app/app-sidebar-layout';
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
        document.documentElement.classList.add('mm-admin');

        return () => document.documentElement.classList.remove('mm-admin');
    }, []);

    return (
        <AppLayoutTemplate breadcrumbs={breadcrumbs}>
            {children}
            <FlashToast />
        </AppLayoutTemplate>
    );
}
