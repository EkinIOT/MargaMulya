import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Kolom } from './form-fields';

/** Mengubah "-6,123, 106,456" (salinan dari Google Maps) menjadi dua angka. */
function pecahKoordinat(teks: string): [string, string] | null {
    const cocok = teks.match(
        /^\s*(-?\d+(?:[.,]\d+)?)\s*[,;]\s*(-?\d+(?:[.,]\d+)?)\s*$/,
    );

    return cocok
        ? [cocok[1].replace(',', '.'), cocok[2].replace(',', '.')]
        : null;
}

const MULAI: L.LatLngTuple = [-6.05, 106.5];

/**
 * Isian lintang dan bujur dengan peta untuk menandai titik. Peta hanya alat bantu:
 * yang disimpan adalah dua angka di kolom. Titik awal peta bukan data destinasi.
 */
export function PilihTitik({
    lintangAwal,
    bujurAwal,
    galat,
}: {
    lintangAwal: string | null;
    bujurAwal: string | null;
    galat: { lintang?: string; bujur?: string };
}) {
    const [lintang, setLintang] = useState(lintangAwal ?? '');
    const [bujur, setBujur] = useState(bujurAwal ?? '');
    const wadah = useRef<HTMLDivElement>(null);
    const peta = useRef<L.Map | null>(null);
    const penanda = useRef<L.CircleMarker | null>(null);

    // Buat peta sekali.
    useEffect(() => {
        if (!wadah.current) {
            return;
        }

        const lat = Number(lintangAwal);
        const lng = Number(bujurAwal);
        const adaAwal =
            lintangAwal !== null &&
            bujurAwal !== null &&
            !isNaN(lat) &&
            !isNaN(lng);

        const instans = L.map(wadah.current, {
            scrollWheelZoom: false,
        }).setView(adaAwal ? [lat, lng] : MULAI, adaAwal ? 16 : 11);

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            referrerPolicy: 'strict-origin-when-cross-origin',
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
        }).addTo(instans);

        instans.on('click', (e: L.LeafletMouseEvent) => {
            setLintang(e.latlng.lat.toFixed(7));
            setBujur(e.latlng.lng.toFixed(7));
        });

        peta.current = instans;

        const pengamat = new ResizeObserver(() => instans.invalidateSize());
        pengamat.observe(wadah.current);

        return () => {
            pengamat.disconnect();
            instans.remove();
            peta.current = null;
            penanda.current = null;
        };
        // Hanya nilai awal yang dibaca di sini.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Gambar penanda mengikuti isian.
    useEffect(() => {
        const instans = peta.current;

        if (!instans) {
            return;
        }

        const lat = Number(lintang.replace(',', '.'));
        const lng = Number(bujur.replace(',', '.'));
        const valid =
            lintang.trim() !== '' &&
            bujur.trim() !== '' &&
            !isNaN(lat) &&
            !isNaN(lng);

        if (!valid) {
            penanda.current?.remove();
            penanda.current = null;

            return;
        }

        if (!penanda.current) {
            penanda.current = L.circleMarker([lat, lng], {
                radius: 10,
                color: '#ffffff',
                weight: 3,
                fillColor: '#193b50',
                fillOpacity: 1,
            }).addTo(instans);
        } else {
            penanda.current.setLatLng([lat, lng]);
        }

        if (!instans.getBounds().contains([lat, lng])) {
            instans.setView([lat, lng], Math.max(instans.getZoom(), 15));
        }
    }, [lintang, bujur]);

    return (
        <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
                <Kolom
                    id="lintang"
                    label="Lintang"
                    wajib={false}
                    error={galat.lintang}
                >
                    <Input
                        id="lintang"
                        name="lintang"
                        inputMode="decimal"
                        placeholder="Contoh: -6.1234567"
                        value={lintang}
                        onChange={(e) => {
                            const dua = pecahKoordinat(e.target.value);

                            if (dua) {
                                setLintang(dua[0]);
                                setBujur(dua[1]);
                            } else {
                                setLintang(e.target.value);
                            }
                        }}
                    />
                </Kolom>
                <Kolom
                    id="bujur"
                    label="Bujur"
                    wajib={false}
                    error={galat.bujur}
                >
                    <Input
                        id="bujur"
                        name="bujur"
                        inputMode="decimal"
                        placeholder="Contoh: 106.1234567"
                        value={bujur}
                        onChange={(e) => setBujur(e.target.value)}
                    />
                </Kolom>
            </div>
            <div
                ref={wadah}
                className="relative z-0 h-72 w-full overflow-hidden rounded-md border"
                role="region"
                aria-label="Peta untuk menandai titik"
            />
            <p className="text-sm text-muted-foreground">
                Cara 1: perbesar peta sampai lokasinya terlihat, lalu klik
                tempatnya. Cara 2: di Google Maps, klik kanan lokasi, klik angka
                koordinat, lalu tempel ke kolom Lintang. Bila belum pasti,
                kosongkan kedua kolom. Destinasi tanpa titik tidak muncul di
                peta.
            </p>
        </div>
    );
}
