import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { IKON_KATEGORI, type Pilihan, type TitikDesa } from './peta-desa-tipe';

const kurangiGerak = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function ikon(kategori: string, aktif: boolean): L.DivIcon {
    const Ikon = IKON_KATEGORI[kategori] ?? MapPin;
    const ukuran = aktif ? 44 : 36;
    const svg = renderToStaticMarkup(
        <Ikon size={aktif ? 22 : 18} strokeWidth={2.2} aria-hidden="true" />,
    );

    return L.divIcon({
        className: 'mm-pin-wrap',
        html: `<span class="mm-titik mm-titik-${kategori}${aktif ? ' mm-titik-aktif' : ''}">${svg}</span>`,
        iconSize: [ukuran, ukuran],
        iconAnchor: [ukuran / 2, ukuran / 2],
    });
}

/**
 * Peta wisata dan fasilitas desa (Leaflet, ubin OpenStreetMap). Penanda diperbarui di tempat;
 * peta tidak dibuat ulang saat kategori atau pilihan berubah. `pusatkan` yang naik menggeser
 * tampilan ke semua penanda yang sedang terlihat.
 */
export default function PetaDesaLeaflet({
    titik,
    pilihan,
    onPilih,
    pusat,
    pusatkan,
    onGagalMuat,
}: {
    titik: TitikDesa[];
    pilihan: Pilihan | null;
    onPilih: (p: Pilihan | null) => void;
    pusat: [number, number];
    pusatkan: number;
    onGagalMuat?: (gagal: boolean) => void;
}) {
    const wadah = useRef<HTMLDivElement>(null);
    const peta = useRef<L.Map | null>(null);
    const penanda = useRef<Map<string, L.Marker>>(new Map());
    const onPilihRef = useRef(onPilih);
    onPilihRef.current = onPilih;
    const gagalRef = useRef(onGagalMuat);
    gagalRef.current = onGagalMuat;
    const sudahBingkai = useRef(false);

    // Peta dibuat sekali.
    useEffect(() => {
        if (!wadah.current) {
            return;
        }

        const instans = L.map(wadah.current, {
            scrollWheelZoom: false,
            zoomControl: true,
        }).setView(pusat, 14);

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

        instans.on('click', () => onPilihRef.current(null));
        peta.current = instans;
        const daftarPenanda = penanda.current;

        const pengamat = new ResizeObserver(() => instans.invalidateSize());
        pengamat.observe(wadah.current);

        return () => {
            pengamat.disconnect();
            instans.remove();
            peta.current = null;
            daftarPenanda.clear();
            sudahBingkai.current = false;
        };
        // Pusat awal hanya dibaca saat peta dibuat.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Penanda: tambah yang baru, buang yang hilang.
    useEffect(() => {
        const instans = peta.current;

        if (!instans) {
            return;
        }

        const ada = new Set(titik.map((t) => t.id));

        penanda.current.forEach((m, id) => {
            if (!ada.has(id)) {
                m.remove();
                penanda.current.delete(id);
            }
        });

        for (const t of titik) {
            if (penanda.current.has(t.id)) {
                continue;
            }

            const m = L.marker([t.lat, t.lng], {
                icon: ikon(t.category, false),
                title: t.name,
                alt: t.name,
                keyboard: true,
                riseOnHover: true,
            }).addTo(instans);

            m.on('click', (e) => {
                L.DomEvent.stopPropagation(e);
                onPilihRef.current({ jenis: 'titik', id: t.id });
            });
            penanda.current.set(t.id, m);
        }
    }, [titik]);

    // Penanda terpilih membesar.
    useEffect(() => {
        penanda.current.forEach((m, id) => {
            const aktif = pilihan?.id === id;
            const t = titik.find((x) => x.id === id);

            if (t) {
                m.setIcon(ikon(t.category, aktif));
                m.setZIndexOffset(aktif ? 1000 : 0);
            }
        });
        // Daftar `titik` ditangani efek penanda di atas.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pilihan]);

    // Geser peta ke pilihan.
    useEffect(() => {
        const instans = peta.current;

        if (!instans || !pilihan) {
            return;
        }

        const tujuan = titik.find((t) => t.id === pilihan.id);

        if (!tujuan) {
            return;
        }

        instans.panTo([tujuan.lat, tujuan.lng], { animate: !kurangiGerak() });
        // Hanya pilihan baru yang menggeser peta.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pilihan?.id]);

    // Bingkai semua yang terlihat: sekali di awal, lalu setiap `pusatkan` naik.
    useEffect(() => {
        const instans = peta.current;

        if (!instans) {
            return;
        }

        const titikBatas = titik.map((t): L.LatLngTuple => [t.lat, t.lng]);

        if (titikBatas.length === 0) {
            instans.setView(pusat, 14);

            return;
        }

        instans.fitBounds(L.latLngBounds(titikBatas), {
            padding: [48, 48],
            maxZoom: 17,
            animate: sudahBingkai.current && !kurangiGerak(),
        });
        sudahBingkai.current = true;
        // Hanya dipicu `pusatkan`; data lain tidak boleh mengagetkan tampilan.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pusatkan]);

    return (
        <div
            ref={wadah}
            role="region"
            aria-label="Peta wisata dan fasilitas Desa Marga Mulya"
            className="absolute inset-0 z-0"
        />
    );
}
