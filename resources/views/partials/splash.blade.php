{{-- Layar memuat untuk kunjungan pertama. Dihapus oleh resources/js/lib/splash.ts. --}}
<style>
    .mm-splash {
        position: fixed;
        inset: 0;
        z-index: 100;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1rem;
        background: #ffffff;
        color: #193b50;
        font-family: 'Public Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
        opacity: 0;
        visibility: hidden;
        transition: opacity 0.25s ease, visibility 0s linear 0.25s;
    }

    .mm-splash.show {
        opacity: 1;
        visibility: visible;
        transition: opacity 0.25s ease;
    }

    .mm-splash-mark {
        position: relative;
        display: grid;
        place-items: center;
        width: 5rem;
        height: 5rem;
    }

    .mm-splash-ring {
        position: absolute;
        inset: 0;
        border-radius: 9999px;
        border: 3px solid #e6ebee;
        border-top-color: #193b50;
        animation: mm-splash-spin 0.9s linear infinite;
    }

    .mm-splash-name {
        margin: 0;
        font-size: 1.125rem;
        font-weight: 700;
    }

    .mm-splash-note {
        margin: 0;
        font-size: 0.875rem;
        color: #566570;
    }

    @keyframes mm-splash-spin {
        to { transform: rotate(360deg); }
    }

    @media (prefers-reduced-motion: reduce) {
        .mm-splash, .mm-splash.show { transition: none; }
        .mm-splash-ring { animation: none; border-top-color: #e6ebee; }
    }
</style>
<noscript><style>.mm-splash { display: none; }</style></noscript>

<div id="mm-splash" class="mm-splash" role="status" aria-live="polite">
    <div class="mm-splash-mark" aria-hidden="true">
        <span class="mm-splash-ring"></span>
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#193b50" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
            <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
        </svg>
    </div>
    <p class="mm-splash-name">Marga Mulya</p>
    <p class="mm-splash-note">Memuat situs desa…</p>
</div>
{{-- Muncul hanya bila memuat lebih dari 250 ms, supaya kunjungan cepat tidak berkedip. --}}
<script>
    (function () {
        var splash = document.getElementById('mm-splash');

        if (!splash) {
            return;
        }

        window.__mmSplashTimer = window.setTimeout(function () {
            splash.dataset.shownAt = String(Date.now());
            splash.classList.add('show');
        }, 250);

        // Pengaman: jangan menutup layar selamanya bila skrip gagal dimuat.
        window.setTimeout(function () {
            splash.remove();
        }, 12000);
    })();
</script>
