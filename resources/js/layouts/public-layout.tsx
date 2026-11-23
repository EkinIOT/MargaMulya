import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/home/site-footer';
import { SiteNavbar } from '@/components/home/site-navbar';
import { useEasyRead } from '@/hooks/use-easy-read';

/**
 * Tata letak halaman publik: navbar, konten, footer.
 * Halaman publik selalu memakai tema terang Coastal Earth,
 * terlepas dari pengaturan tampilan dashboard.
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
    const { enabled, toggle } = useEasyRead();

    useEffect(() => {
        const root = document.documentElement;
        const hadDark = root.classList.contains('dark');
        root.classList.add('mm-public');
        root.classList.remove('dark');

        return () => {
            root.classList.remove('mm-public', 'mm-easy');

            if (hadDark) {
                root.classList.add('dark');
            }
        };
    }, []);

    return (
        <div className="mm-root min-h-screen overflow-x-clip antialiased">
            {enabled && (
                <p
                    role="status"
                    className="bg-forest px-4 py-2.5 text-center text-[0.9375rem] font-medium text-white"
                >
                    Mode Mudah Baca aktif. Huruf lebih besar dan teks lebih
                    kontras.
                </p>
            )}
            <SiteNavbar easyRead={enabled} onToggleEasyRead={toggle} />
            <main id="konten" tabIndex={-1} className="outline-none">
                {children}
            </main>
            <SiteFooter />
        </div>
    );
}
