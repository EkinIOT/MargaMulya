import type { Announcement } from '@/data/homepage';
import type { Auth } from '@/types/auth';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            sidebarOpen: boolean;
            /** Pengumuman yang sedang tampil untuk warga. Kosong di halaman admin. */
            pengumuman: Announcement[];
            /** Pesan singkat setelah admin menyimpan sesuatu. */
            pesan: string | null;
            [key: string]: unknown;
        };
    }
}
