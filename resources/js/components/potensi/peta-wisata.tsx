import { MapPin } from 'lucide-react';
import { Suspense, lazy, useMemo, useState } from 'react';
import { CoastOrnament } from '@/components/home/ornaments';
import { Container, Reveal, buttonClass } from '@/components/home/primitives';
import { tautanRute } from '@/lib/peta';
import { cn } from '@/lib/utils';
import type { Destinasi } from '@/types/potensi';
import { TombolGoogleMaps } from './wisata';

const PetaLeaflet = lazy(() => import('./peta-leaflet'));

type Titik = Destinasi & { lat: number; lng: number };

/**
 * Peta interaktif sebagai section sendiri. Hanya dirender bila ada destinasi
 * yang titiknya sudah diisi di CMS; tanpa titik, halaman tidak memuat peta apa pun.
 */
export function PetaWisata({
    titik,
    nomor,
    terpilih,
    onPilih,
    onDetail,
}: {
    titik: Titik[];
    nomor: Record<number, number>;
    terpilih: number | null;
    onPilih: (id: number | null) => void;
    onDetail?: (id: number) => void;
}) {
    const dipilih = useMemo(
        () => titik.find((t) => t.id === terpilih) ?? null,
        [titik, terpilih],
    );
    const rute = dipilih ? tautanRute(dipilih) : null;
    const banyak = titik.length > 1;
    const [gagal, setGagal] = useState(false);

    return (
        <section
            id="peta"
            aria-labelledby="peta-title"
            className="relative scroll-mt-20 overflow-hidden border-y border-stone bg-wash py-10 sm:py-14"
        >
            <CoastOrnament
                shape={4}
                corner="bottom-left"
                tone="wash"
                anchor="middle"
            />
            <Container className="relative">
                <Reveal className="mb-8 flex max-w-[40rem] flex-col gap-3 lg:mb-10">
                    <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                        Peta
                    </p>
                    <h2
                        id="peta-title"
                        className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.1] font-bold tracking-[-0.01em] text-balance text-navy"
                    >
                        Lokasi destinasi di peta
                    </h2>
                    <p className="mm-muted text-[1.0625rem] leading-[1.65] text-ink-muted">
                        Pilih penanda untuk melihat destinasinya. Peta memakai
                        data OpenStreetMap.
                    </p>
                </Reveal>

                <div className="grid gap-6 lg:grid-cols-12 lg:gap-x-8">
                    <div
                        className={cn(
                            'relative h-[24rem] overflow-hidden rounded-xl border border-stone bg-stone sm:h-[28rem] lg:h-[32rem]',
                            banyak ? 'lg:col-span-8' : 'lg:col-span-12',
                        )}
                    >
                        <Suspense
                            fallback={
                                <div className="flex h-full items-center justify-center text-[0.9375rem] text-ink-muted">
                                    Memuat peta...
                                </div>
                            }
                        >
                            <PetaLeaflet
                                titik={titik}
                                nomor={nomor}
                                terpilih={terpilih}
                                onPilih={onPilih}
                                onGagalMuat={setGagal}
                            />
                        </Suspense>

                        {gagal && (
                            <p
                                role="status"
                                className="absolute inset-x-3 top-3 z-[500] rounded-md bg-white px-3 py-2 text-[0.8125rem] leading-snug text-ink shadow-sm sm:right-auto sm:max-w-[26rem]"
                            >
                                Gambar peta belum bisa dimuat. Periksa koneksi
                                internet. Penanda dan tombol Google Maps tetap
                                bisa dipakai.
                            </p>
                        )}

                        {dipilih ? (
                            <div className="absolute inset-x-3 bottom-3 z-[500] flex flex-col gap-3 rounded-lg bg-white p-4 text-ink shadow-md sm:inset-x-auto sm:bottom-4 sm:left-4 sm:w-[22rem]">
                                <div className="flex items-start gap-3">
                                    <span
                                        aria-hidden="true"
                                        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-navy font-display text-[0.875rem] font-bold text-white"
                                    >
                                        {nomor[dipilih.id]}
                                    </span>
                                    <div className="flex min-w-0 flex-col">
                                        <p className="font-display text-[1.125rem] leading-tight font-bold text-navy">
                                            {dipilih.name}
                                        </p>
                                        <p className="mm-muted text-[0.875rem] text-ink-muted">
                                            {dipilih.address ??
                                                dipilih.category}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <TombolGoogleMaps
                                        destinasi={dipilih}
                                        teks="Google Maps"
                                        className={buttonClass(
                                            'primary',
                                            'min-h-11 px-4',
                                        )}
                                    />
                                    {onDetail && (
                                        <button
                                            type="button"
                                            onClick={() => onDetail(dipilih.id)}
                                            className={buttonClass(
                                                'outline',
                                                'min-h-11 px-4',
                                            )}
                                        >
                                            Detail
                                            <span className="sr-only">
                                                {' '}
                                                {dipilih.name}
                                            </span>
                                        </button>
                                    )}
                                    {rute && (
                                        <a
                                            href={rute}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={buttonClass(
                                                'outline',
                                                'min-h-11 px-4',
                                            )}
                                        >
                                            Rute
                                            <span className="sr-only">
                                                ke {dipilih.name} (membuka tab
                                                baru)
                                            </span>
                                        </a>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <p className="pointer-events-none absolute bottom-3 left-3 z-[500] flex items-center gap-2 rounded-md bg-white px-3 py-2 text-[0.8125rem] font-medium text-navy shadow-sm">
                                <MapPin className="size-4" aria-hidden="true" />
                                Pilih penanda untuk melihat destinasi
                            </p>
                        )}
                    </div>

                    {banyak && (
                        <ul
                            aria-label="Destinasi di peta"
                            className="flex flex-col gap-3 lg:col-span-4"
                        >
                            {titik.map((t) => {
                                const aktif = terpilih === t.id;

                                return (
                                    <li key={t.id}>
                                        <button
                                            type="button"
                                            aria-pressed={aktif}
                                            onClick={() => onPilih(t.id)}
                                            className={cn(
                                                'flex w-full items-center gap-4 rounded-lg border-[1.5px] bg-white p-4 text-left transition-colors',
                                                aktif
                                                    ? 'border-navy'
                                                    : 'border-stone hover:border-steel',
                                            )}
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="flex size-9 shrink-0 items-center justify-center rounded-full bg-navy font-display text-[0.9375rem] font-bold text-white"
                                            >
                                                {nomor[t.id]}
                                            </span>
                                            <span className="flex min-w-0 flex-col">
                                                <span className="font-display text-[1.0625rem] leading-snug font-bold text-navy">
                                                    {t.name}
                                                </span>
                                                <span className="mm-muted text-[0.875rem] text-ink-muted">
                                                    {t.category}
                                                </span>
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            </Container>
        </section>
    );
}
