import { LocateFixed, MapPin, X } from 'lucide-react';
import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { SampleBadge, buttonClass } from '@/components/home/primitives';
import { tautanRute } from '@/lib/peta';
import { cn } from '@/lib/utils';
import {
    IKON_KATEGORI,
    type KategoriDesa,
    type Pilihan,
    type TitikDesa,
} from './peta-desa-tipe';

const PetaDesaLeaflet = lazy(() => import('./peta-desa-leaflet'));
const PetaDesaGoogle = lazy(() => import('./peta-desa-google'));
const PetaGoogleTelusur = lazy(() => import('./peta-google-telusur'));

/** Kunci Google Maps JavaScript API. Bila kosong, peta memakai OpenStreetMap. */
const KUNCI_GOOGLE: string = import.meta.env.VITE_GOOGLE_MAPS_KEY ?? '';

function IkonKategori({
    kunci,
    className,
}: {
    kunci: string;
    className?: string;
}) {
    const Ikon = IKON_KATEGORI[kunci] ?? MapPin;

    return <Ikon className={className} aria-hidden="true" />;
}

/**
 * Peta wisata dan fasilitas desa: destinasi wisata plus titik dari admin (UMKM, ATM, masjid,
 * sekolah, klinik, dan lainnya), dengan tombol per kategori dan rute ke Google Maps.
 * `fokus` dari luar (mis. tombol "Lihat di peta" pada kartu destinasi) memilih satu titik.
 */
export function PetaDesa({
    titik,
    kategori,
    pusat,
    fokus = null,
    onDetail,
}: {
    titik: TitikDesa[];
    kategori: KategoriDesa[];
    pusat: [number, number];
    fokus?: { id: string; n: number } | null;
    /** Dipanggil saat pengunjung membuka rincian destinasi wisata dari kartu peta. */
    onDetail?: (id: string) => void;
}) {
    const adaIsi = useMemo(
        () => new Set(titik.map((t) => t.category)),
        [titik],
    );
    const kategoriAda = useMemo(
        () => kategori.filter((k) => adaIsi.has(k.key)),
        [kategori, adaIsi],
    );
    const [aktif, setAktif] = useState<Set<string>>(() => new Set(adaIsi));
    const [pilihan, setPilihan] = useState<Pilihan | null>(null);
    const [pusatkan, setPusatkan] = useState(0);
    const [gagalUbin, setGagalUbin] = useState(false);
    const [tampilan, setTampilan] = useState<'desa' | 'google'>('desa');
    const [mesin, setMesin] = useState<'google' | 'osm'>(
        KUNCI_GOOGLE ? 'google' : 'osm',
    );

    // Pilihan dari luar komponen: pastikan kategorinya terlihat, lalu pilih titiknya.
    useEffect(() => {
        if (!fokus) {
            return;
        }

        const t = titik.find((x) => x.id === fokus.id);

        if (t) {
            setAktif((lama) => new Set(lama).add(t.category));
            setPilihan({ jenis: 'titik', id: t.id });
        }
        // Hanya permintaan fokus baru yang memilih titik.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [fokus?.n]);

    const titikTampil = useMemo(
        () => titik.filter((t) => aktif.has(t.category)),
        [titik, aktif],
    );

    function ubah(kunci: string) {
        setAktif((lama) => {
            const baru = new Set(lama);

            if (baru.has(kunci)) {
                baru.delete(kunci);
            } else {
                baru.add(kunci);
            }

            return baru;
        });
        setPilihan((p) =>
            p && titik.find((t) => t.id === p.id)?.category === kunci
                ? null
                : p,
        );
    }

    function pilihDariDaftar(t: TitikDesa) {
        setAktif((lama) => new Set(lama).add(t.category));
        setPilihan({ jenis: 'titik', id: t.id });
        document
            .getElementById('peta')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    const dipilih = pilihan
        ? (titik.find((t) => t.id === pilihan.id) ?? null)
        : null;
    const adaSampel = titik.some((t) => t.isSample);
    const rute = dipilih ? tautanRute(dipilih) : null;

    return (
        <div>
            {adaSampel && (
                <div className="mb-4 flex flex-wrap items-center gap-3 border border-stone bg-white px-4 py-3 text-[0.9375rem] leading-snug text-ink">
                    <SampleBadge />
                    <p className="mm-muted min-w-0 flex-1 basis-72 text-ink-muted">
                        Sebagian titik di peta ini masih Data Contoh, belum
                        berasal dari data lapangan Pemerintah Desa.
                    </p>
                </div>
            )}

            <div
                role="group"
                aria-label="Jenis peta"
                className="mb-4 flex flex-wrap gap-2"
            >
                {(
                    [
                        ['desa', 'Titik desa'],
                        ['google', 'Telusuri di Google Maps'],
                    ] as const
                ).map(([kunci, label]) => (
                    <button
                        key={kunci}
                        type="button"
                        aria-pressed={tampilan === kunci}
                        onClick={() => setTampilan(kunci)}
                        className={cn(
                            'inline-flex min-h-11 items-center border px-4 text-[0.9375rem] font-semibold transition-colors',
                            tampilan === kunci
                                ? 'border-navy bg-navy text-white'
                                : 'border-stone bg-white text-navy hover:border-steel',
                        )}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {tampilan === 'google' && (
                <Suspense
                    fallback={
                        <div className="flex h-40 items-center justify-center text-[0.9375rem] text-ink-muted">
                            Memuat peta...
                        </div>
                    }
                >
                    <PetaGoogleTelusur pusat={pusat} />
                </Suspense>
            )}

            <div
                className={cn(
                    'border border-stone bg-white',
                    tampilan === 'google' && 'hidden',
                )}
            >
                <div
                    role="group"
                    aria-label="Pilih isi peta"
                    className="flex flex-wrap items-center gap-2 border-b border-stone p-3"
                >
                    {kategoriAda.map((k) => {
                        const hidup = aktif.has(k.key);
                        const jumlah = titik.filter(
                            (t) => t.category === k.key,
                        ).length;

                        return (
                            <button
                                key={k.key}
                                type="button"
                                aria-pressed={hidup}
                                onClick={() => ubah(k.key)}
                                className={cn(
                                    'inline-flex min-h-11 items-center gap-2 border-[1.5px] px-3 text-[0.9375rem] font-medium transition-colors',
                                    hidup
                                        ? 'border-navy bg-navy text-white'
                                        : 'border-stone bg-white text-ink hover:border-steel',
                                )}
                            >
                                <IkonKategori
                                    kunci={k.key}
                                    className="size-4"
                                />
                                {k.label}
                                <span
                                    className={cn(
                                        'text-[0.8125rem] tabular-nums',
                                        hidup
                                            ? 'text-white/80'
                                            : 'text-ink-muted',
                                    )}
                                >
                                    {jumlah}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div className="relative h-[30rem] bg-stone sm:h-[34rem] lg:h-[38rem]">
                    <Suspense
                        fallback={
                            <div className="flex h-full items-center justify-center text-[0.9375rem] text-ink-muted">
                                Memuat peta...
                            </div>
                        }
                    >
                        {mesin === 'google' ? (
                            <PetaDesaGoogle
                                kunci={KUNCI_GOOGLE}
                                titik={titikTampil}
                                pilihan={pilihan}
                                onPilih={setPilihan}
                                pusat={pusat}
                                pusatkan={pusatkan}
                                onGagal={() => setMesin('osm')}
                            />
                        ) : (
                            <PetaDesaLeaflet
                                titik={titikTampil}
                                pilihan={pilihan}
                                onPilih={setPilihan}
                                pusat={pusat}
                                pusatkan={pusatkan}
                                onGagalMuat={setGagalUbin}
                            />
                        )}
                    </Suspense>

                    {KUNCI_GOOGLE && (
                        <button
                            type="button"
                            onClick={() =>
                                setMesin((m) =>
                                    m === 'google' ? 'osm' : 'google',
                                )
                            }
                            className="absolute top-[3.75rem] right-3 z-[500] inline-flex min-h-11 items-center border border-stone bg-white px-3 text-[0.875rem] font-medium text-navy shadow-sm hover:border-steel"
                        >
                            {mesin === 'google'
                                ? 'Pakai peta OSM'
                                : 'Pakai peta Google'}
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => setPusatkan((n) => n + 1)}
                        className="absolute top-3 right-3 z-[500] inline-flex min-h-11 items-center gap-2 border border-stone bg-white px-3 text-[0.875rem] font-medium text-navy shadow-sm hover:border-steel"
                    >
                        <LocateFixed className="size-4" aria-hidden="true" />
                        Tampilkan semua
                    </button>

                    {gagalUbin && (
                        <p
                            role="status"
                            className="absolute top-3 left-3 z-[500] max-w-[20rem] bg-white px-3 py-2 text-[0.8125rem] leading-snug text-ink shadow-sm"
                        >
                            Gambar peta belum bisa dimuat. Periksa koneksi
                            internet. Tempat tetap bisa dipilih dari daftar di
                            bawah.
                        </p>
                    )}

                    {titik.length === 0 && (
                        <p className="absolute inset-x-3 top-16 z-[500] bg-white px-4 py-3 text-[0.9375rem] leading-snug text-ink shadow-sm sm:right-auto sm:max-w-[26rem]">
                            Titik di peta ini sedang disiapkan oleh Pemerintah
                            Desa.
                        </p>
                    )}

                    {dipilih && (
                        <div className="absolute inset-x-3 bottom-3 z-[500] max-h-[60%] overflow-y-auto border border-stone bg-white p-4 text-ink shadow-md sm:inset-x-auto sm:bottom-4 sm:left-4 sm:w-[23rem]">
                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="font-display text-[1.125rem] leading-tight font-bold text-navy">
                                        {dipilih.name}
                                    </p>
                                    <p className="mm-muted mt-1 text-[0.875rem] text-ink-muted">
                                        {dipilih.categoryLabel}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setPilihan(null)}
                                    className="-mt-1 -mr-1 inline-flex size-11 shrink-0 items-center justify-center text-ink-muted hover:text-navy"
                                >
                                    <X className="size-5" aria-hidden="true" />
                                    <span className="sr-only">
                                        Tutup keterangan
                                    </span>
                                </button>
                            </div>

                            <div className="mt-3 flex flex-col gap-2 text-[0.9375rem] leading-snug">
                                {dipilih.note && <p>{dipilih.note}</p>}
                                {dipilih.address && (
                                    <p className="mm-muted text-ink-muted">
                                        {dipilih.address}
                                    </p>
                                )}
                                {dipilih.hours && (
                                    <p className="mm-muted text-ink-muted">
                                        Jam: {dipilih.hours}
                                    </p>
                                )}
                                {dipilih.isSample && (
                                    <SampleBadge className="self-start" />
                                )}
                                <div className="flex flex-wrap gap-2 pt-1">
                                    {rute && (
                                        <a
                                            href={rute}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={buttonClass(
                                                'primary',
                                                'min-h-11 px-4',
                                            )}
                                        >
                                            Rute di Google Maps
                                            <span className="sr-only">
                                                {' '}
                                                ke {dipilih.name} (membuka tab
                                                baru)
                                            </span>
                                        </a>
                                    )}
                                    {onDetail &&
                                        dipilih.category === 'wisata' && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    onDetail(dipilih.id)
                                                }
                                                className={buttonClass(
                                                    'outline',
                                                    'min-h-11 px-4',
                                                )}
                                            >
                                                Lihat detail
                                            </button>
                                        )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <p className="mm-muted mt-3 text-[0.8125rem] leading-[1.6] text-ink-muted">
                Peta © kontributor OpenStreetMap. Tombol rute membuka Google
                Maps.
            </p>

            {titik.length > 0 && (
                <div className="mt-8">
                    <h3 className="font-display text-[1.25rem] leading-tight font-bold text-navy">
                        Daftar tempat
                    </h3>
                    <div className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        {kategoriAda.map((k) => (
                            <section
                                key={k.key}
                                aria-label={k.label}
                                className="border border-stone bg-white p-4"
                            >
                                <h4 className="flex items-center gap-2 font-display text-[1.0625rem] font-bold text-navy">
                                    <IkonKategori
                                        kunci={k.key}
                                        className="size-4"
                                    />
                                    {k.label}
                                </h4>
                                <ul className="mt-2 flex flex-col">
                                    {titik
                                        .filter((t) => t.category === k.key)
                                        .map((t) => (
                                            <li key={t.id}>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        pilihDariDaftar(t)
                                                    }
                                                    className="min-h-11 w-full text-left text-[0.9375rem] underline-offset-4 hover:underline"
                                                >
                                                    {t.name}
                                                    {t.isSample && (
                                                        <span className="mm-muted ml-2 text-[0.8125rem] text-ink-muted">
                                                            Data Contoh
                                                        </span>
                                                    )}
                                                </button>
                                            </li>
                                        ))}
                                </ul>
                            </section>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
