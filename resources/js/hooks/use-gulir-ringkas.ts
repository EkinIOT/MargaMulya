import { useEffect, useState } from 'react';

/**
 * True setelah pengunjung menggulir cukup jauh dari atas halaman.
 * Dipakai tombol melayang supaya hanya menampilkan ikon saat orang sedang
 * membaca, sehingga tidak menutupi isi halaman.
 */
export function useGulirRingkas(batas = 160) {
    const [ringkas, setRingkas] = useState(false);

    useEffect(() => {
        const perbarui = () => setRingkas(window.scrollY > batas);
        perbarui();
        window.addEventListener('scroll', perbarui, { passive: true });

        return () => window.removeEventListener('scroll', perbarui);
    }, [batas]);

    return ringkas;
}
