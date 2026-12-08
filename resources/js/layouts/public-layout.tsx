import { router } from '@inertiajs/react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { useEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import { ChatWidget } from '@/components/home/chat-widget';
import { EasyReadButton } from '@/components/home/easy-read-button';
import { EmergencyPopup } from '@/components/home/emergency-popup';
import { FloatingHints } from '@/components/home/floating-hints';
import { LatarWarna } from '@/components/home/ornaments';
import { PageLoader } from '@/components/home/page-loader';
import { SiteFooter } from '@/components/home/site-footer';
import { SiteNavbar } from '@/components/home/site-navbar';
import { UtilityBar } from '@/components/home/utility-bar';
import { useEasyRead } from '@/hooks/use-easy-read';
import { prefersReducedMotion } from '@/hooks/use-in-view';

/**
 * Tata letak halaman publik: navbar, konten, footer.
 * Halaman publik selalu memakai tema terang hijau,
 * terlepas dari pengaturan tampilan dashboard.
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
    const { enabled, toggle } = useEasyRead();
    const mainRef = useRef<HTMLElement>(null);

    // Setelah pindah halaman, fokus ke konten supaya pembaca layar ikut berpindah.
    useEffect(
        () =>
            router.on('navigate', (event) => {
                if (event.detail.page.component) {
                    mainRef.current?.focus({ preventScroll: true });
                }
            }),
        [],
    );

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

    // Gulir halus. Dimatikan bila pengunjung meminta gerakan dikurangi.
    useEffect(() => {
        if (prefersReducedMotion()) {
            return;
        }

        const lenis = new Lenis({
            lerp: 0.12,
            anchors: true,
        });
        let frame = requestAnimationFrame(function loop(time) {
            lenis.raf(time);
            frame = requestAnimationFrame(loop);
        });

        return () => {
            cancelAnimationFrame(frame);
            lenis.destroy();
        };
    }, []);

    return (
        <div className="mm-root relative isolate min-h-screen overflow-x-clip antialiased">
            <LatarWarna />
            {enabled && (
                <p
                    role="status"
                    className="bg-navy px-4 py-2.5 text-center text-[0.9375rem] font-medium text-white"
                >
                    Mode Mudah Baca aktif. Huruf lebih besar dan teks lebih
                    kontras.
                </p>
            )}
            <UtilityBar />
            <SiteNavbar />
            <main
                id="konten"
                ref={mainRef}
                tabIndex={-1}
                className="outline-none"
            >
                {children}
            </main>
            <SiteFooter />
            <EasyReadButton enabled={enabled} onToggle={toggle} />
            <ChatWidget />
            <FloatingHints />
            <EmergencyPopup />
            <PageLoader />
        </div>
    );
}
