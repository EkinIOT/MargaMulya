import type {
    AgendaItem,
    Announcement,
    KontakDesa,
    NewsItem,
} from '@/data/homepage';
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
            /** Berita dan agenda dari CMS. Kosong di halaman admin. */
            berita: NewsItem[];
            agenda: AgendaItem[];
            /** Jam pelayanan kantor desa dari CMS. */
            jamPelayanan: { day: string; time: string | null }[];
            /** Alamat, nomor, email, dan media sosial desa dari CMS. Null di halaman admin. */
            kontak: KontakDesa | null;
            /** Pesan singkat setelah admin menyimpan sesuatu. */
            pesan: string | null;
            [key: string]: unknown;
        };
    }
}
