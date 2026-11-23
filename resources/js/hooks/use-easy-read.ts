import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'mm-mudah-baca';

function readStored() {
    try {
        return window.localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
        return false;
    }
}

/**
 * Mode Mudah Baca: memperbesar seluruh ukuran huruf dan menaikkan
 * kontras teks sekunder. Pilihan disimpan di perangkat pengunjung.
 */
export function useEasyRead() {
    const [enabled, setEnabled] = useState(false);

    useEffect(() => {
        setEnabled(readStored());
    }, []);

    useEffect(() => {
        document.documentElement.classList.toggle('mm-easy', enabled);

        try {
            window.localStorage.setItem(STORAGE_KEY, enabled ? '1' : '0');
        } catch {
            // Penyimpanan tidak tersedia, mode tetap berlaku di halaman ini.
        }
    }, [enabled]);

    const toggle = useCallback(() => setEnabled((value) => !value), []);

    return { enabled, toggle };
}
