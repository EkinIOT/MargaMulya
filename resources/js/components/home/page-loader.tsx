import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

/** Loader baru muncul bila pindah halaman lebih lama dari ini (ms). */
const SHOW_DELAY = 250;
/** Setelah muncul, loader tampil minimal sekian ms supaya tidak berkedip. */
const MIN_VISIBLE = 450;
/** Loader ditutup paksa bila perpindahan tak kunjung selesai (ms). */
const BATAS_TUNGGU = 30000;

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
        let failsafe: number | undefined;
        let shownAt = 0;
        let shown = false;

        // Dipakai saat perpindahan selesai. Loader yang sudah tampil
        // bertahan sebentar supaya tidak berkedip.
        function selesai() {
            window.clearTimeout(showTimer);
            window.clearTimeout(failsafe);

            if (!shown) {
                return;
            }

            const wait = Math.max(0, MIN_VISIBLE - (Date.now() - shownAt));

            window.clearTimeout(hideTimer);
            hideTimer = window.setTimeout(() => {
                shown = false;
                setVisible(false);
            }, wait);
        }

        // 'before' dipakai, bukan 'start': klik pada link yang sudah
        // di-prefetch memakai permintaan prefetch, dan Inertia tidak
        // mengirim 'start' untuk klik itu.
        const offBefore = router.on('before', (event) => {
            const { visit } = event.detail;

            if (visit.method !== 'get' || visit.prefetch) {
                return;
            }

            window.clearTimeout(hideTimer);
            window.clearTimeout(showTimer);
            window.clearTimeout(failsafe);
            showTimer = window.setTimeout(() => {
                shown = true;
                shownAt = Date.now();
                setVisible(true);
            }, SHOW_DELAY);
            // Jaga-jaga bila perpindahan gagal tanpa event penutup.
            failsafe = window.setTimeout(selesai, BATAS_TUNGGU);
        });

        const offNavigate = router.on('navigate', selesai);

        const offFinish = router.on('finish', (event) => {
            // Selesainya prefetch di latar belakang tidak boleh menutup
            // loader milik perpindahan yang sedang berjalan.
            if (event.detail.visit.prefetch) {
                return;
            }

            selesai();
        });

        return () => {
            offBefore();
            offNavigate();
            offFinish();
            window.clearTimeout(showTimer);
            window.clearTimeout(hideTimer);
            window.clearTimeout(failsafe);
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
