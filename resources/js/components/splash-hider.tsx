import { useEffect } from 'react';
import { hideSplash } from '@/lib/splash';

/** Dipasang sekali di akar aplikasi. Setelah halaman tampil, layar memuat ditutup. */
export function SplashHider() {
    useEffect(() => {
        hideSplash();
    }, []);

    return null;
}
