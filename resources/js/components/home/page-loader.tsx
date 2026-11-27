import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

/** Loader baru muncul bila pindah halaman lebih lama dari ini (ms). */
const SHOW_DELAY = 250;
/** Setelah muncul, loader tampil minimal sekian ms supaya tidak berkedip. */
const MIN_VISIBLE = 450;

/**
 * Animasi memuat saat pindah halaman. Navigasi yang cepat tidak
 * memunculkan apa-apa. Hanya perpindahan halaman (GET) yang dihitung,
 * jadi mengirim formulir aspirasi tidak menutup layar.
 */
export function PageLoader() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        let showTimer: number | undefined;
        let hideTimer: number | undefined;
        let shownAt = 0;
        let shown = false;

        const offStart = router.on('start', (event) => {
            const { visit } = event.detail;

            if (visit.method !== 'get' || visit.prefetch) {
                return;
            }

            window.clearTimeout(hideTimer);
            window.clearTimeout(showTimer);
            showTimer = window.setTimeout(() => {
                shown = true;
                shownAt = Date.now();
                setVisible(true);
            }, SHOW_DELAY);
        });

        const offFinish = router.on('finish', () => {
            window.clearTimeout(showTimer);

            if (!shown) {
                return;
            }

            const wait = Math.max(0, MIN_VISIBLE - (Date.now() - shownAt));

            hideTimer = window.setTimeout(() => {
                shown = false;
                setVisible(false);
            }, wait);
        });

        return () => {
            offStart();
            offFinish();
            window.clearTimeout(showTimer);
            window.clearTimeout(hideTimer);
        };
    }, []);

    return (
        <div
            role="status"
            aria-live="polite"
            aria-hidden={!visible}
            data-visible={visible}
            className="mm-loader"
        >
            {visible && <span className="sr-only">Memuat halaman</span>}
            <div className="mm-loader-mark" aria-hidden="true">
                <span className="mm-loader-ring" />
                <img
                    src="/images/logo/marga-mulya.svg"
                    alt=""
                    width={760}
                    height={486}
                    className="h-7 w-auto"
                />
            </div>
            <p aria-hidden="true" className="mm-loader-text">
                Memuat halaman
            </p>
        </div>
    );
}
