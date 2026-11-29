import { MapPin } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { IKON_KATEGORI, type Pilihan, type TitikDesa } from './peta-desa-tipe';

type JendelaGoogle = Window & {
    __mmGoogleSiap?: () => void;
    gm_authFailure?: () => void;
};

const kurangiGerak = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let janjiMuat: Promise<void> | null = null;

/** Memuat Google Maps JavaScript API satu kali untuk seluruh halaman. */
function muatGoogle(kunci: string): Promise<void> {
    const jendela = window as JendelaGoogle;

    if (janjiMuat) {
        return janjiMuat;
    }

    janjiMuat = new Promise<void>((selesai, gagal) => {
        if ((window as { google?: { maps?: unknown } }).google?.maps) {
            selesai();

            return;
        }

        jendela.__mmGoogleSiap = () => selesai();

        const skrip = document.createElement('script');
        skrip.src =
            'https://maps.googleapis.com/maps/api/js?' +
            new URLSearchParams({
                key: kunci,
                v: 'weekly',
                language: 'id',
                region: 'ID',
                loading: 'async',
                callback: '__mmGoogleSiap',
            }).toString();
        skrip.async = true;
        skrip.onerror = () => {
            janjiMuat = null;
            gagal(new Error('Google Maps tidak bisa dimuat'));
        };
        document.head.append(skrip);
    });

    return janjiMuat;
}

function isiPenanda(el: HTMLElement, kategori: string, aktif: boolean) {
    const Ikon = IKON_KATEGORI[kategori] ?? MapPin;
    const ukuran = aktif ? 44 : 36;
    const svg = renderToStaticMarkup(
        <Ikon size={aktif ? 22 : 18} strokeWidth={2.2} aria-hidden="true" />,
    );

    el.style.width = `${ukuran}px`;
    el.style.height = `${ukuran}px`;
    el.style.zIndex = aktif ? '1000' : '1';
    el.innerHTML = `<span class="mm-titik mm-titik-${kategori}${aktif ? ' mm-titik-aktif' : ''}">${svg}</span>`;
}

/**
 * Peta wisata dan fasilitas desa di atas Google Maps. Antarmukanya sama dengan versi Leaflet,
 * jadi pin, kategori, kartu keterangan, dan daftar tempat tidak berubah. Penanda dibuat dengan
 * OverlayView supaya memakai gaya `.mm-titik` yang sama. Bila kunci ditolak atau skrip gagal
 * dimuat, `onGagal` dipanggil dan halaman kembali ke OpenStreetMap.
 */
export default function PetaDesaGoogle({
    kunci,
    titik,
    pilihan,
    onPilih,
    pusat,
    pusatkan,
    onGagal,
}: {
    kunci: string;
    titik: TitikDesa[];
    pilihan: Pilihan | null;
    onPilih: (p: Pilihan | null) => void;
    pusat: [number, number];
    pusatkan: number;
    onGagal: () => void;
}) {
    const wadah = useRef<HTMLDivElement>(null);
    // oxlint-disable-next-line typescript/no-redundant-type-constituents
    const peta = useRef<google.maps.Map | null>(null);
    const lapisan = useRef<
        Map<string, { el: HTMLButtonElement; hapus: () => void }>
    >(new Map());
    const buatPenanda = useRef<
        | ((
              t: TitikDesa,
              klik: () => void,
          ) => { el: HTMLButtonElement; hapus: () => void })
        | null
    >(null);
    const titikRef = useRef(titik);
    titikRef.current = titik;
    const onPilihRef = useRef(onPilih);
    onPilihRef.current = onPilih;
    const onGagalRef = useRef(onGagal);
    onGagalRef.current = onGagal;
    const sudahBingkai = useRef(false);
    const siap = useRef(false);

    function bingkai(animasi: boolean) {
        const instans = peta.current;

        if (!instans) {
            return;
        }

        const daftar = titikRef.current;

        if (daftar.length === 0) {
            instans.setCenter({ lat: pusat[0], lng: pusat[1] });
            instans.setZoom(14);

            return;
        }

        const batas = new google.maps.LatLngBounds();
        daftar.forEach((t) => batas.extend({ lat: t.lat, lng: t.lng }));
        instans.fitBounds(batas, 56);
        google.maps.event.addListenerOnce(instans, 'idle', () => {
            if ((instans.getZoom() ?? 0) > 17) {
                instans.setZoom(17);
            }
        });
        sudahBingkai.current = animasi;
    }

    // Peta dibuat sekali.
    useEffect(() => {
        let dibatalkan = false;
        const jendela = window as JendelaGoogle;
        const penandaSaatIni = lapisan.current;

        jendela.gm_authFailure = () => onGagalRef.current();

        muatGoogle(kunci)
            .then(async () => {
                const { Map: PetaGoogle, OverlayView } =
                    (await google.maps.importLibrary(
                        'maps',
                    )) as google.maps.MapsLibrary;

                if (dibatalkan || !wadah.current) {
                    return;
                }

                const instans = new PetaGoogle(wadah.current, {
                    center: { lat: pusat[0], lng: pusat[1] },
                    zoom: 14,
                    gestureHandling: 'cooperative',
                    streetViewControl: false,
                    fullscreenControl: true,
                    mapTypeControl: true,
                    clickableIcons: false,
                    keyboardShortcuts: true,
                });
                instans.addListener('click', () => onPilihRef.current(null));
                peta.current = instans;

                buatPenanda.current = (t, klik) => {
                    const el = document.createElement('button');
                    el.type = 'button';
                    el.className = 'mm-pin-wrap';
                    el.title = t.name;
                    el.setAttribute('aria-label', t.name);
                    el.style.position = 'absolute';
                    el.style.padding = '0';
                    el.style.border = '0';
                    el.style.background = 'transparent';
                    el.style.cursor = 'pointer';
                    el.addEventListener('click', (e) => {
                        e.stopPropagation();
                        klik();
                    });
                    isiPenanda(el, t.category, false);

                    class Penanda extends OverlayView {
                        onAdd() {
                            this.getPanes()?.overlayMouseTarget.appendChild(el);
                        }

                        draw() {
                            const proyeksi = this.getProjection();
                            const titikPiksel = proyeksi?.fromLatLngToDivPixel(
                                new google.maps.LatLng(t.lat, t.lng),
                            );

                            if (!titikPiksel) {
                                return;
                            }

                            el.style.left = `${titikPiksel.x - el.offsetWidth / 2}px`;
                            el.style.top = `${titikPiksel.y - el.offsetHeight / 2}px`;
                        }

                        onRemove() {
                            el.remove();
                        }
                    }

                    const lapis = new Penanda();
                    lapis.setMap(instans);

                    return { el, hapus: () => lapis.setMap(null) };
                };

                siap.current = true;
                sinkron();
                bingkai(false);
            })
            .catch(() => {
                if (!dibatalkan) {
                    onGagalRef.current();
                }
            });

        return () => {
            dibatalkan = true;
            penandaSaatIni.forEach((p) => p.hapus());
            penandaSaatIni.clear();
            peta.current = null;
            buatPenanda.current = null;
            siap.current = false;
            sudahBingkai.current = false;
            jendela.gm_authFailure = undefined;
        };
        // Kunci dan pusat awal hanya dibaca saat peta dibuat.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [kunci]);

    function sinkron() {
        const buat = buatPenanda.current;

        if (!buat || !peta.current) {
            return;
        }

        const ada = new Set(titikRef.current.map((t) => t.id));

        lapisan.current.forEach((p, id) => {
            if (!ada.has(id)) {
                p.hapus();
                lapisan.current.delete(id);
            }
        });

        for (const t of titikRef.current) {
            if (!lapisan.current.has(t.id)) {
                lapisan.current.set(
                    t.id,
                    buat(t, () =>
                        onPilihRef.current({ jenis: 'titik', id: t.id }),
                    ),
                );
            }
        }
    }

    // Penanda: tambah yang baru, buang yang hilang.
    useEffect(() => {
        sinkron();
    }, [titik]);

    // Penanda terpilih membesar.
    useEffect(() => {
        lapisan.current.forEach((p, id) => {
            const t = titik.find((x) => x.id === id);

            if (t) {
                isiPenanda(p.el, t.category, pilihan?.id === id);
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

        const posisi = { lat: tujuan.lat, lng: tujuan.lng };

        if (kurangiGerak()) {
            instans.setCenter(posisi);
        } else {
            instans.panTo(posisi);
        }
        // Hanya pilihan baru yang menggeser peta.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pilihan?.id]);

    // Bingkai semua yang terlihat setiap `pusatkan` naik.
    useEffect(() => {
        if (siap.current && pusatkan > 0) {
            bingkai(true);
        }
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
