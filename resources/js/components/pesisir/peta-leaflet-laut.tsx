import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import {
    angka,
    kelasDari,
    KEPUTUSAN,
    keputusanAman,
    warnaTeksDi,
    type LapisId,
    type PetaData,
    type TitikLaut,
} from './peta-tipe';

const NAMA_PENDEK: Record<string, string> = {
    pesisir: 'Dekat pantai',
    pulau_laki: 'P. Laki',
    pulau_lancang: 'P. Lancang',
    pulau_pari: 'P. Pari',
};

type XY = [number, number];

/**
 * Area tampilan tiap daerah tangkap: lingkaran berjari-jari radius_m di sekitar titik sampel,
 * dipotong garis tengah antar-titik supaya area tetangga tidak saling menimpa.
 * Ini batas gambar, bukan batas resmi; penilaiannya tetap di titik sampel.
 */
export function areaDaerah(
    titik: Pick<TitikLaut, 'kunci' | 'lat' | 'lon' | 'radius_m'>[],
): Record<string, L.LatLngTuple[]> {
    const lat0 = titik.reduce((a, t) => a + t.lat, 0) / titik.length;
    const lon0 = titik.reduce((a, t) => a + t.lon, 0) / titik.length;
    const kx = 111320 * Math.cos((lat0 * Math.PI) / 180);
    const ky = 110574;
    const keXY = (t: { lat: number; lon: number }): XY => [
        (t.lon - lon0) * kx,
        (t.lat - lat0) * ky,
    ];
    const hasil: Record<string, L.LatLngTuple[]> = {};

    for (const t of titik) {
        const [cx, cy] = keXY(t);
        let poli: XY[] = Array.from({ length: 72 }, (_, i) => {
            const a = (i / 72) * Math.PI * 2;

            return [
                cx + t.radius_m * Math.cos(a),
                cy + t.radius_m * Math.sin(a),
            ];
        });

        for (const u of titik) {
            if (u.kunci === t.kunci || poli.length === 0) {
                continue;
            }

            const [ux, uy] = keXY(u);
            const nx = ux - cx;
            const ny = uy - cy;
            const mx = (cx + ux) / 2;
            const my = (cy + uy) / 2;
            // Simpan sisi yang lebih dekat ke titik ini (Sutherland-Hodgman terhadap satu garis).
            const dalam = (p: XY) => (p[0] - mx) * nx + (p[1] - my) * ny <= 0;
            const baru: XY[] = [];

            for (let i = 0; i < poli.length; i++) {
                const a = poli[i];
                const b = poli[(i + 1) % poli.length];
                const da = dalam(a);
                const db = dalam(b);

                if (da) {
                    baru.push(a);
                }

                if (da !== db) {
                    const fa = (a[0] - mx) * nx + (a[1] - my) * ny;
                    const fb = (b[0] - mx) * nx + (b[1] - my) * ny;
                    const r = fa / (fa - fb);
                    baru.push([
                        a[0] + (b[0] - a[0]) * r,
                        a[1] + (b[1] - a[1]) * r,
                    ]);
                }
            }

            poli = baru;
        }

        hasil[t.kunci] = poli.map(([x, y]) => [y / ky + lat0, x / kx + lon0]);
    }

    return hasil;
}

type Tampil = {
    warna: string;
    teksWarna: string;
    nilai: string;
    label: string;
    panah: number | null;
    aria: string;
};

const KOSONG: Pick<Tampil, 'warna' | 'teksWarna' | 'nilai' | 'panah'> = {
    warna: KEPUTUSAN.tidak_diketahui.warna,
    teksWarna: '#ffffff',
    nilai: '?',
    panah: null,
};

/** Apa yang digambar di satu titik, menurut lapis dan waktu terpilih. Data kosong tidak pernah tampak aman. */
export function tampilDari(t: TitikLaut, idx: number, lapis: LapisId): Tampil {
    const l = t.langkah[idx];
    const k = l?.kondisi ?? null;
    const nama = NAMA_PENDEK[t.kunci] ?? t.nama;

    if (!l) {
        return {
            ...KOSONG,
            label: 'Tidak ada data',
            aria: `${nama}: tidak ada data`,
        };
    }

    if (lapis === 'kelayakan') {
        const s = KEPUTUSAN[keputusanAman(l.keputusan)];

        return {
            warna: s.warna,
            teksWarna: s.teks,
            nilai: s.simbol,
            label: s.label,
            panah: null,
            aria: `${nama}: ${s.label}`,
        };
    }

    if (lapis === 'arah') {
        if (!k || k.arah_derajat === null) {
            return {
                ...KOSONG,
                label: 'Tidak ada data',
                aria: `${nama}: arah angin tidak tersedia`,
            };
        }

        return {
            warna: '#244638',
            teksWarna: '#ffffff',
            nilai: '',
            panah: (k.arah_derajat + 180) % 360,
            label: `dari ${k.arah ?? '-'}, ${angka(k.angin_kn)} kn`,
            aria: `${nama}: angin dari ${k.arah ?? 'arah tidak diketahui'}, ${angka(k.angin_kn)} knot`,
        };
    }

    const nilai =
        lapis === 'gelombang'
            ? (k?.gelombang_m ?? null)
            : lapis === 'angin'
              ? (k?.angin_kn ?? null)
              : lapis === 'suhu'
                ? (k?.suhu_c ?? null)
                : (k?.hujan_mm ?? null);
    const kelas = kelasDari(lapis, nilai);

    if (!kelas || nilai === null) {
        return {
            ...KOSONG,
            label: 'Tidak ada data',
            aria: `${nama}: data tidak tersedia`,
        };
    }

    const satuan =
        lapis === 'gelombang'
            ? 'm'
            : lapis === 'angin'
              ? 'kn'
              : lapis === 'suhu'
                ? '°C'
                : 'mm/jam';

    return {
        warna: kelas.warna,
        teksWarna: warnaTeksDi(kelas.warna),
        nilai: angka(nilai),
        label: `${angka(nilai)} ${satuan}`,
        panah: null,
        aria: `${nama}: ${angka(nilai)} ${satuan}`,
    };
}

function htmlTitik(): string {
    return (
        '<span class="mm-pl-badge"><span class="mm-pl-nilai"></span>' +
        '<svg class="mm-pl-panah" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L20 21 L12 16.5 L4 21 Z"/></svg></span>' +
        '<span class="mm-pl-label"><b></b><span></span></span>'
    );
}

function terapkan(
    el: HTMLElement | undefined,
    nama: string,
    tampil: Tampil,
    aktif: boolean,
) {
    if (!el) {
        return;
    }

    el.classList.toggle('mm-pl-aktif', aktif);
    el.setAttribute('aria-label', tampil.aria);

    const badge = el.querySelector<HTMLElement>('.mm-pl-badge');
    const nilai = el.querySelector<HTMLElement>('.mm-pl-nilai');
    const panah = el.querySelector<SVGElement>('.mm-pl-panah');
    const judul = el.querySelector<HTMLElement>('.mm-pl-label b');
    const isi = el.querySelector<HTMLElement>('.mm-pl-label span');

    if (badge) {
        badge.style.backgroundColor = tampil.warna;
        badge.style.color = tampil.teksWarna;
    }

    if (nilai) {
        nilai.textContent = tampil.nilai;
        nilai.style.display = tampil.panah === null ? '' : 'none';
    }

    if (panah) {
        panah.style.display = tampil.panah === null ? 'none' : '';
        panah.style.transform = `rotate(${tampil.panah ?? 0}deg)`;
        panah.style.fill = tampil.teksWarna;
    }

    if (judul) {
        judul.textContent = nama;
    }

    if (isi) {
        isi.textContent = tampil.label;
    }
}

const kurangiGerak = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Peta Leaflet kondisi laut. Satu area dan satu penanda per daerah tangkap, tanpa interpolasi di luar area.
 * Pergantian waktu dan lapis hanya mengubah gaya penanda yang sudah ada (tanpa membuat ulang peta).
 */
export default function PetaLeafletLaut({
    data,
    idx,
    lapis,
    terpilih,
    onPilih,
    onGagalMuat,
}: {
    data: PetaData;
    idx: number;
    lapis: LapisId;
    terpilih: string | null;
    onPilih: (kunci: string | null) => void;
    onGagalMuat?: (gagal: boolean) => void;
}) {
    const wadah = useRef<HTMLDivElement>(null);
    const peta = useRef<L.Map | null>(null);
    const penanda = useRef<Map<string, { marker: L.Marker; area: L.Polygon }>>(
        new Map(),
    );
    const rute = useRef<L.Polyline | null>(null);
    const sudahPas = useRef(false);
    const onPilihRef = useRef(onPilih);
    onPilihRef.current = onPilih;
    const gagalRef = useRef(onGagalMuat);
    gagalRef.current = onGagalMuat;

    // Buat peta sekali.
    useEffect(() => {
        if (!wadah.current) {
            return;
        }

        const instans = L.map(wadah.current, {
            scrollWheelZoom: false,
            zoomControl: true,
            attributionControl: true,
            zoomAnimation: !kurangiGerak(),
            markerZoomAnimation: !kurangiGerak(),
        });

        const ubin = L.tileLayer(
            'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
            {
                maxZoom: 14,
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
        instans.setView([-5.97, 106.55], 11);

        peta.current = instans;
        const daftar = penanda.current;
        const pengamat = new ResizeObserver(() => instans.invalidateSize());
        pengamat.observe(wadah.current);

        return () => {
            pengamat.disconnect();
            instans.remove();
            peta.current = null;
            daftar.clear();
            rute.current = null;
            sudahPas.current = false;
        };
    }, []);

    // Titik desa (tetap).
    useEffect(() => {
        const instans = peta.current;

        if (!instans) {
            return;
        }

        const m = L.marker([data.desa.lat, data.desa.lon], {
            icon: L.divIcon({
                className: 'mm-pl-wrap',
                html: '<span class="mm-pl-desa"></span><span class="mm-pl-desa-label">Marga Mulya</span>',
                iconSize: [96, 40],
                iconAnchor: [48, 8],
            }),
            interactive: false,
            keyboard: false,
        }).addTo(instans);

        return () => {
            m.remove();
        };
    }, [data.desa.lat, data.desa.lon]);

    // Pasang dan perbarui penanda titik sampel.
    useEffect(() => {
        const instans = peta.current;

        if (!instans) {
            return;
        }

        const ada = new Set(data.titik.map((t) => t.kunci));

        penanda.current.forEach((p, kunci) => {
            if (!ada.has(kunci)) {
                p.marker.remove();
                p.area.remove();
                penanda.current.delete(kunci);
            }
        });

        const areaSemua = areaDaerah(data.titik);

        for (const t of data.titik) {
            const tampil = tampilDari(t, idx, lapis);
            const nama = NAMA_PENDEK[t.kunci] ?? t.nama;
            let p = penanda.current.get(t.kunci);

            if (!p) {
                const area = L.polygon(areaSemua[t.kunci], {
                    color: tampil.warna,
                    weight: 2.5,
                    lineJoin: 'round',
                    fillColor: tampil.warna,
                    fillOpacity: 0.32,
                    interactive: true,
                    bubblingMouseEvents: false,
                }).addTo(instans);

                area.on('click', (e) => {
                    L.DomEvent.stopPropagation(e);
                    onPilihRef.current(t.kunci);
                });
                // Titik paling barat memasang label di kiri, lainnya di kanan, supaya label tidak saling menutup.
                const kiri = t.lon <= Math.min(...data.titik.map((x) => x.lon));
                const marker = L.marker([t.lat, t.lon], {
                    icon: L.divIcon({
                        className: 'mm-pl-wrap',
                        html: `<div class="mm-pl${kiri ? ' mm-pl-kiri' : ''}">${htmlTitik()}</div>`,
                        iconSize: [156, 48],
                        iconAnchor: kiri ? [132, 24] : [24, 24],
                    }),
                    title: t.nama,
                    keyboard: true,
                    riseOnHover: true,
                }).addTo(instans);

                marker.on('click', (e) => {
                    L.DomEvent.stopPropagation(e);
                    onPilihRef.current(t.kunci);
                });
                p = { marker, area };
                penanda.current.set(t.kunci, p);
            }

            const aktif = terpilih === t.kunci;

            p.area.setStyle({
                color: tampil.warna,
                fillColor: tampil.warna,
                weight: aktif ? 5 : 2.5,
                fillOpacity: aktif ? 0.41 : 0.27,
            });

            if (aktif) {
                p.area.bringToFront();
            }
            terapkan(
                p.marker.getElement()?.querySelector<HTMLElement>('.mm-pl') ??
                    undefined,
                nama,
                tampil,
                terpilih === t.kunci,
            );
        }

        // Garis rute dari desa ke daerah terpilih, berwarna sesuai penilaiannya.
        const dipilih = data.titik.find((t) => t.kunci === terpilih);

        if (dipilih) {
            const warna = tampilDari(dipilih, idx, lapis).warna;
            const garis: L.LatLngTuple[] = [
                [data.desa.lat, data.desa.lon],
                [dipilih.lat, dipilih.lon],
            ];

            if (rute.current) {
                rute.current.setLatLngs(garis).setStyle({ color: warna });
            } else {
                rute.current = L.polyline(garis, {
                    color: warna,
                    weight: 3,
                    dashArray: '9 7',
                    interactive: false,
                }).addTo(instans);
            }
        } else if (rute.current) {
            rute.current.remove();
            rute.current = null;
        }

        if (!sudahPas.current && data.titik.length > 0) {
            sudahPas.current = true;
            const lebar = window.innerWidth >= 1024;

            instans.fitBounds(
                L.latLngBounds([
                    [data.desa.lat, data.desa.lon],
                    ...data.titik.map(
                        (t) => [t.lat, t.lon] as [number, number],
                    ),
                ]),
                {
                    paddingTopLeft: [48, 56],
                    paddingBottomRight: [lebar ? 392 : 48, lebar ? 64 : 96],
                    maxZoom: 13,
                    animate: false,
                },
            );
        }
    }, [data, idx, lapis, terpilih]);

    // Geser peta agar titik terpilih tidak tertutup panel.
    useEffect(() => {
        const instans = peta.current;
        const p = terpilih ? penanda.current.get(terpilih) : null;

        if (!instans || !p) {
            return;
        }

        const lebar = window.innerWidth >= 1024;

        instans.panInside(p.marker.getLatLng(), {
            paddingTopLeft: [64, 72],
            paddingBottomRight: [lebar ? 392 : 64, lebar ? 96 : 280],
            animate: !kurangiGerak(),
        });
    }, [terpilih]);

    return (
        <div
            ref={wadah}
            className="absolute inset-0 z-0"
            role="application"
            aria-label="Peta prakiraan kondisi laut di sekitar Desa Marga Mulya"
        />
    );
}
