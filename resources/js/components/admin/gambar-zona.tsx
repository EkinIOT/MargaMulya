import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Eraser, Undo2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';

type Titik = [number, number];

/**
 * Menggambar batas zona di peta: klik untuk menambah titik, seret titik untuk memindahkan.
 * Yang disimpan adalah daftar titik (JSON) di kolom tersembunyi `poligon`.
 * Peta hanya alat bantu; titik awal peta bukan data zona.
 */
export function GambarZona({
    awal,
    pusat,
    galat,
}: {
    awal: Titik[];
    pusat: Titik;
    galat?: string;
}) {
    const [titik, setTitik] = useState<Titik[]>(awal);
    const wadah = useRef<HTMLDivElement>(null);
    const peta = useRef<L.Map | null>(null);
    const lapis = useRef<L.LayerGroup | null>(null);
    const titikRef = useRef(titik);
    titikRef.current = titik;

    useEffect(() => {
        if (!wadah.current) {
            return;
        }

        const instans = L.map(wadah.current, { scrollWheelZoom: false });

        if (awal.length >= 3) {
            instans.fitBounds(L.latLngBounds(awal), {
                padding: [32, 32],
                maxZoom: 17,
            });
        } else {
            instans.setView(pusat, 15);
        }

        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            referrerPolicy: 'strict-origin-when-cross-origin',
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
        }).addTo(instans);

        lapis.current = L.layerGroup().addTo(instans);
        instans.on('click', (e: L.LeafletMouseEvent) => {
            setTitik((lama) => [
                ...lama,
                [
                    Number(e.latlng.lat.toFixed(7)),
                    Number(e.latlng.lng.toFixed(7)),
                ],
            ]);
        });
        peta.current = instans;

        const pengamat = new ResizeObserver(() => instans.invalidateSize());
        pengamat.observe(wadah.current);

        return () => {
            pengamat.disconnect();
            instans.remove();
            peta.current = null;
            lapis.current = null;
        };
        // Hanya nilai awal yang dibaca di sini.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Gambar ulang bentuk dan titik tiap kali daftar titik berubah.
    useEffect(() => {
        const grup = lapis.current;

        if (!grup) {
            return;
        }

        grup.clearLayers();

        if (titik.length >= 3) {
            L.polygon(titik, {
                color: '#244638',
                weight: 3,
                fillColor: '#244638',
                fillOpacity: 0.2,
                interactive: false,
            }).addTo(grup);
        } else if (titik.length === 2) {
            L.polyline(titik, {
                color: '#244638',
                weight: 3,
                interactive: false,
            }).addTo(grup);
        }

        titik.forEach((p, i) => {
            const m = L.marker(p, {
                draggable: true,
                title: `Titik ${i + 1}`,
                icon: L.divIcon({
                    className: 'mm-pin-wrap',
                    html: `<span class="mm-pin" style="font-size:0.75rem">${i + 1}</span>`,
                    iconSize: [26, 26],
                    iconAnchor: [13, 13],
                }),
            }).addTo(grup);

            m.on('dragend', () => {
                const { lat, lng } = m.getLatLng();
                setTitik(
                    titikRef.current.map((x, j): Titik =>
                        j === i
                            ? [Number(lat.toFixed(7)), Number(lng.toFixed(7))]
                            : x,
                    ),
                );
            });
        });
    }, [titik]);

    return (
        <div className="grid gap-3">
            <input type="hidden" name="poligon" value={JSON.stringify(titik)} />
            <div
                ref={wadah}
                className="relative z-0 h-96 w-full overflow-hidden rounded-md border"
                role="region"
                aria-label="Peta untuk menggambar batas zona"
            />
            <div className="flex flex-wrap items-center gap-3">
                <Button
                    type="button"
                    variant="outline"
                    disabled={titik.length === 0}
                    onClick={() => setTitik((lama) => lama.slice(0, -1))}
                >
                    <Undo2 />
                    Urungkan titik terakhir
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    disabled={titik.length === 0}
                    onClick={() => setTitik([])}
                >
                    <Eraser />
                    Hapus semua titik
                </Button>
                <p className="text-sm text-muted-foreground" aria-live="polite">
                    {titik.length} titik
                    {titik.length < 3 ? ' (butuh minimal 3)' : ''}
                </p>
            </div>
            {galat && (
                <p
                    role="alert"
                    className="text-sm font-medium text-destructive"
                >
                    {galat}
                </p>
            )}
            <p className="text-sm text-muted-foreground">
                Perbesar peta sampai batas zona terlihat jelas, lalu klik di
                sekeliling zona secara berurutan. Seret nomor untuk memindahkan
                titik. Gambar sedekat mungkin dengan wilayah yang pernah
                tergenang.
            </p>
        </div>
    );
}
