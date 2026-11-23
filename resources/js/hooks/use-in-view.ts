import { useEffect, useRef, useState } from 'react';

type Options = {
    /** Bagian elemen yang harus terlihat sebelum dianggap masuk layar. */
    threshold?: number;
    rootMargin?: string;
    /** Berhenti mengamati setelah pertama kali terlihat. */
    once?: boolean;
};

/**
 * Mengembalikan ref dan status apakah elemen sudah masuk layar.
 * Dipakai untuk animasi muncul dan hitungan angka.
 */
export function useInView<T extends Element = HTMLDivElement>({
    threshold = 0.2,
    rootMargin = '0px 0px -8% 0px',
    once = true,
}: Options = {}) {
    const ref = useRef<T | null>(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const node = ref.current;

        if (!node) {
            return;
        }

        if (typeof IntersectionObserver === 'undefined') {
            setInView(true);

            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setInView(true);

                    if (once) {
                        observer.disconnect();
                    }
                } else if (!once) {
                    setInView(false);
                }
            },
            { threshold, rootMargin },
        );

        observer.observe(node);

        return () => observer.disconnect();
    }, [threshold, rootMargin, once]);

    return { ref, inView };
}

export function prefersReducedMotion() {
    return (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
}
