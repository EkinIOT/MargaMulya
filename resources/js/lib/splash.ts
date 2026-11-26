/** Setelah tampil, layar memuat bertahan minimal sekian ms supaya tidak berkedip. */
const MIN_VISIBLE = 450;

type SplashWindow = Window & { __mmSplashTimer?: number };

/** Menutup layar memuat pertama (lihat resources/views/partials/splash.blade.php). */
export function hideSplash() {
    const splash = document.getElementById('mm-splash');

    window.clearTimeout((window as SplashWindow).__mmSplashTimer);

    if (!splash) {
        return;
    }

    const shownAt = Number(splash.dataset.shownAt ?? 0);
    const wait = shownAt
        ? Math.max(0, MIN_VISIBLE - (Date.now() - shownAt))
        : 0;

    window.setTimeout(() => {
        splash.classList.remove('show');
        window.setTimeout(() => splash.remove(), 300);
    }, wait);
}
