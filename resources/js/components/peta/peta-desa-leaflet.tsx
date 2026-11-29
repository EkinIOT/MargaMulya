import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
    IKON_KATEGORI,
    pusatZona,
    STATUS,
    type Pilihan,
    type TitikDesa,
    type ZonaTampil,
} from './peta-desa-tipe';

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

function gayaZona(z: ZonaTampil, aktif: boolean): L.PathOptions {
    const s = STATUS[z.status];

    return {
        color: s.warna,
        weight: s.tebal + (aktif ? 2 : 0),
        dashArray: s.garis,
        fillColor: s.warna,
        fillOpacity: Math.min(0.6, s.isi + (aktif ? 0.12 : 0)),
        lineJoin: 'round',
    };
}

/**
 * Peta Desa (Leaflet, ubin OpenStreetMap). Penanda dan zona diperbarui di tempat; peta tidak
 * dibuat ulang saat kategori, status, atau pilihan berubah. `pusatkan` yang naik menggeser
 * tampilan ke semua yang sedang terlihat.
 */
export default function PetaDesaLeaflet({
    titik,
    zona,
    pilihan,
    onPilih,
    pusat,
    pusatkan,
    onGagalMuat,
}: {
    titik: TitikDesa[];
    zona: ZonaTampil[];
    pilihan: Pilihan | null;
    onPilih: (p: Pilihan | null) => void;
    pusat: [number, number];
    pusatkan: number;
    onGagalMuat?: (gagal: boolean) => void;
}) {
    const wadah = useRef<HTMLDivElement>(null);
    const peta = useRef<L.Map | null>(null);
    const penanda = useRef<Map<string, L.Marker>>(new Map());
    const poligon = useRef<Map<number, L.Polygon>>(new Map());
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
        const daftarPoligon = poligon.current;

        const pengamat = new ResizeObserver(() => instans.invalidateSize());
        pengamat.observe(wadah.current);

        return () => {
            pengamat.disconnect();
            instans.remove();
            peta.current = null;
            daftarPenanda.clear();
            daftarPoligon.clear();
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

    // Zona: bentuk sekali per zona, gaya mengikuti status dan pilihan.
    useEffect(() => {
        const instans = peta.current;

        if (!instans) {
            return;
        }

        const ada = new Set(zona.map((z) => z.id));

        poligon.current.forEach((p, id) => {
            if (!ada.has(id)) {
                p.remove();
                poligon.current.delete(id);
            }
        });

        for (const z of zona) {
            const aktif = pilihan?.jenis === 'zona' && pilihan.id === z.id;
            let p = poligon.current.get(z.id);

            if (!p) {
                p = L.polygon(z.polygon, gayaZona(z, aktif)).addTo(instans);
                p.on('click', (e) => {
                    L.DomEvent.stopPropagation(e);
                    onPilihRef.current({ jenis: 'zona', id: z.id });
                });
                p.bindTooltip('', {
                    permanent: true,
                    direction: 'center',
                    className: 'mm-zona-label',
                });
                poligon.current.set(z.id, p);
            } else {
                p.setStyle(gayaZona(z, aktif));
            }

            p.setTooltipContent(
                `${z.name}<br><strong>${STATUS[z.status].label}</strong>`,
            );
            // Zona di bawah penanda: klik penanda tidak tertutup polygon.
            p.bringToBack();
        }
    }, [zona, pilihan]);

    // Penanda terpilih membesar.
    useEffect(() => {
        penanda.current.forEach((m, id) => {
            const aktif = pilihan?.jenis === 'titik' && pilihan.id === id;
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

        const tujuan =
            pilihan.jenis === 'titik'
                ? titik.find((t) => t.id === pilihan.id)
                : zona.find((z) => z.id === pilihan.id);

        if (!tujuan) {
            return;
        }

        const ke: [number, number] =
            'polygon' in tujuan
                ? pusatZona(tujuan.polygon)
                : [tujuan.lat, tujuan.lng];

        instans.panTo(ke, { animate: !kurangiGerak() });
        // Hanya pilihan baru yang menggeser peta.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pilihan?.jenis, pilihan?.id]);

    // Bingkai semua yang terlihat: sekali di awal, lalu setiap `pusatkan` naik.
    useEffect(() => {
        const instans = peta.current;

        if (!instans) {
            return;
        }

        const titikBatas: L.LatLngTuple[] = [
            ...titik.map((t): L.LatLngTuple => [t.lat, t.lng]),
            ...zona.flatMap((z) =>
                z.polygon.map((p): L.LatLngTuple => [p[0], p[1]]),
            ),
        ];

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
            aria-label="Peta Desa Marga Mulya"
            className="absolute inset-0 z-0"
        />
    );
}
