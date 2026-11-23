import { useEffect, useState } from 'react';

/**
 * Mencatat section mana yang sedang berada di tengah layar,
 * untuk menandai menu navigasi yang aktif.
 */
export function useActiveSection(ids: string[], fallback = ids[0]) {
    const [active, setActive] = useState(fallback);
    const key = ids.join('|');

    useEffect(() => {
        const sections = key
            .split('|')
            .map((id) => document.getElementById(id))
            .filter((node): node is HTMLElement => node !== null);

        if (
            sections.length === 0 ||
            typeof IntersectionObserver === 'undefined'
        ) {
            return;
        }

        const visible = new Map<string, number>();

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        visible.set(entry.target.id, entry.intersectionRatio);
                    } else {
                        visible.delete(entry.target.id);
                    }
                }

                // Ambil section pertama (urutan dokumen) yang terlihat di pita tengah.
                const current = sections.find((section) =>
                    visible.has(section.id),
                );

                if (current) {
                    setActive(current.id);
                }
            },
            { rootMargin: '-35% 0px -55% 0px', threshold: [0, 0.01] },
        );

        sections.forEach((section) => observer.observe(section));

        return () => observer.disconnect();
    }, [key]);

    return active;
}
