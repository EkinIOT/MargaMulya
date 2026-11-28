import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import type { Destinasi } from '@/types/potensi';

type Titik = Destinasi & { lat: number; lng: number };

function ikon(nomor: number, aktif: boolean): L.DivIcon {
    const ukuran = aktif ? 44 : 36;

    return L.divIcon({
        className: 'mm-pin-wrap',
        html: `<span class="mm-pin${aktif ? ' mm-pin-aktif' : ''}">${nomor}</span>`,
        iconSize: [ukuran, ukuran],
        iconAnchor: [ukuran / 2, ukuran / 2],
    });
}

const kurangiGerak = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Peta Leaflet dengan ubin OpenStreetMap. Satu penanda per destinasi yang punya titik.
 * Kartu dan penanda saling terhubung lewat `terpilih` dan `onPilih`.
 */
export default function PetaLeaflet({
    titik,
    nomor,
    terpilih,
    onPilih,
    onGagalMuat,
}: {
    titik: Titik[];
    /** Nomor penanda mengikuti urutan di daftar destinasi, bukan urutan titik. */
    nomor: Record<number, number>;
    terpilih: number | null;
    onPilih: (id: number) => void;
    /** Dipanggil bila ubin peta dasar tidak bisa dimuat (offline atau diblokir). */
    onGagalMuat?: (gagal: boolean) => void;
}) {
    const wadah = useRef<HTMLDivElement>(null);
    const peta = useRef<L.Map | null>(null);
    const penanda = useRef<Map<number, L.Marker>>(new Map());
    const onPilihRef = useRef(onPilih);
    onPilihRef.current = onPilih;
    const gagalRef = useRef(onGagalMuat);
    gagalRef.current = onGagalMuat;

    // Buat peta sekali, bersihkan saat dilepas.
    useEffect(() => {
        if (!wadah.current) {
            return;
        }

        const instans = L.map(wadah.current, {
            scrollWheelZoom: false,
            zoomControl: true,
            attributionControl: true,
        });

        // OpenStreetMap meminta Referer yang jelas. Tanpa itu, ubin bisa ditolak.
        const ubin = L.tileLayer(
            'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
            {
                maxZoom: 19,
                referrerPolicy: 'strict-origin-when-cross-origin',
                attribution:
                    '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
            },
        ).addTo(instans);

        let galat = 0;
        ubin.on('tileerror', () => {
            galat += 1;

            if (galat >= 3) {
                gagalRef.current?.(true);
            }
        });
        ubin.on('tileload', () => {
            if (galat > 0) {
                galat = 0;
                gagalRef.current?.(false);
            }
        });

        peta.current = instans;
        const daftarPenanda = penanda.current;

        // Peta yang tersembunyi (tab Daftar di HP) berukuran nol. Hitung ulang saat tampil.
        const pengamat = new ResizeObserver(() => instans.invalidateSize());
        pengamat.observe(wadah.current);

        return () => {
            pengamat.disconnect();
            instans.remove();
            peta.current = null;
            daftarPenanda.clear();
        };
    }, []);

    // Pasang penanda dan bingkai peta setiap kali daftar titik berubah.
    useEffect(() => {
        const instans = peta.current;

        if (!instans) {
            return;
        }

        penanda.current.forEach((m) => m.remove());
        penanda.current.clear();

        for (const t of titik) {
            const m = L.marker([t.lat, t.lng], {
                icon: ikon(nomor[t.id] ?? 0, false),
                title: t.name,
                alt: t.name,
                keyboard: true,
                riseOnHover: true,
            }).addTo(instans);

            m.on('click', () => onPilihRef.current(t.id));
            penanda.current.set(t.id, m);
        }

        if (titik.length === 1) {
            instans.setView([titik[0].lat, titik[0].lng], 15);
        } else if (titik.length > 1) {
            instans.fitBounds(
                L.latLngBounds(titik.map((t) => [t.lat, t.lng])),
                { padding: [48, 48], maxZoom: 15 },
            );
        }
    }, [titik, nomor]);

    // Tandai penanda terpilih dan geser peta ke sana.
    useEffect(() => {
        const instans = peta.current;

        penanda.current.forEach((m, id) => {
            m.setIcon(ikon(nomor[id] ?? 0, id === terpilih));
            m.setZIndexOffset(id === terpilih ? 1000 : 0);
        });

        const t = titik.find((x) => x.id === terpilih);

        if (instans && t) {
            instans.setView([t.lat, t.lng], Math.max(instans.getZoom(), 14), {
                animate: !kurangiGerak(),
            });
        }
        // `titik` dan `nomor` dibaca di sini, tetapi perubahannya ditangani efek di atas.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [terpilih]);

    return (
        <div
            ref={wadah}
            role="region"
            aria-label="Peta destinasi wisata"
            className="absolute inset-0 z-0"
        />
    );
}
