import { Compass, List, Map as IkonPeta, MapPin } from 'lucide-react';
import { Suspense, lazy, useMemo, useState } from 'react';
import { Container, Reveal } from '@/components/home/primitives';
import { adaTitik } from '@/lib/peta';
import { cn } from '@/lib/utils';
import type { Destinasi } from '@/types/potensi';
import { DetailDestinasi, KartuDestinasi, TombolGoogleMaps } from './wisata';

const PetaLeaflet = lazy(() => import('./peta-leaflet'));

/** Panel pengganti peta selama belum ada destinasi yang titiknya diisi. */
function PetaKosong({ destinasi }: { destinasi: Destinasi[] }) {
    return (
        <div className="flex h-full flex-col justify-center gap-5 p-8 sm:p-10">
            <Compass className="size-10 text-sand" aria-hidden="true" />
            <div className="flex flex-col gap-2">
                <h3 className="font-display text-[1.5rem] leading-tight font-bold text-white">
                    Peta wisata desa
                </h3>
                <p className="mm-muted-dark max-w-[30rem] text-[1rem] leading-relaxed text-mist-soft">
                    Titik destinasi belum ditandai. Setelah koordinatnya diisi
                    di CMS, penanda muncul di peta ini dan terhubung dengan
                    kartu destinasi. Sementara itu, lokasi bisa dicari lewat
                    Google Maps.
                </p>
            </div>
            <ul className="flex flex-col gap-2">
                {destinasi.map((d) => (
                    <li key={d.id}>
                        <TombolGoogleMaps
                            destinasi={d}
                            teks={`Cari ${d.name} di Google Maps`}
                            className="inline-flex min-h-11 items-center gap-2 text-[1rem] font-semibold text-white underline decoration-[1.5px] underline-offset-[6px] hover:text-sand"
                        />
                    </li>
                ))}
            </ul>
        </div>
    );
}

export function PenjelajahWisata({ destinasi }: { destinasi: Destinasi[] }) {
    const [kategori, setKategori] = useState('');
    const [terpilih, setTerpilih] = useState<number | null>(null);
    const [dibuka, setDibuka] = useState<Destinasi | null>(null);
    const [tampil, setTampil] = useState<'daftar' | 'peta'>('daftar');

    const kategoriAda = useMemo(
        () => Array.from(new Set(destinasi.map((d) => d.category))),
        [destinasi],
    );

    // Nomor penanda mengikuti urutan di daftar penuh, supaya tidak berubah saat disaring.
    const nomor = useMemo(() => {
        const hasil: Record<number, number> = {};
        let n = 0;

        for (const d of destinasi) {
            if (adaTitik(d)) {
                hasil[d.id] = ++n;
            }
        }

        return hasil;
    }, [destinasi]);

    const tampilkan = destinasi.filter(
        (d) => kategori === '' || d.category === kategori,
    );
    const titik = useMemo(
        () =>
            tampilkan.filter(adaTitik) as (Destinasi & {
                lat: number;
                lng: number;
            })[],
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [destinasi, kategori],
    );
    const semuaTitik = Object.keys(nomor).length;
    const dipilih = destinasi.find((d) => d.id === terpilih) ?? null;

    function pilih(id: number) {
        setTerpilih(id);
        document
            .getElementById(`destinasi-${id}`)
            ?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }

    function pilihDariKartu(id: number) {
        setTerpilih(id);

        // Di HP peta ada di tab lain. Pindah ke sana supaya hasil pilihan terlihat.
        if (window.matchMedia('(max-width: 1023px)').matches) {
            setTampil('peta');
        }
    }

    return (
        <section
            id="wisata"
            aria-labelledby="wisata-title"
            className="mm-dark relative bg-navy-deep py-16 text-white sm:py-20 lg:py-24"
        >
            <Container>
                <Reveal className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-10">
                    <div className="flex flex-col gap-4 lg:col-span-7">
                        <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-sand uppercase">
                            Jelajah desa
                        </p>
                        <h2
                            id="wisata-title"
                            className="font-display text-[clamp(2rem,4vw,3rem)] leading-[1.05] font-bold tracking-[-0.015em] text-balance"
                        >
                            Wisata pesisir Marga Mulya
                        </h2>
                    </div>
                    <p className="mm-muted-dark text-[1.0625rem] leading-[1.65] text-mist-soft lg:col-span-5 lg:pb-1">
                        Pilih destinasi di daftar atau di peta. Setiap kartu
                        terhubung dengan penandanya, lengkap dengan fasilitas
                        dan tautan Google Maps bila datanya sudah diisi.
                    </p>
                </Reveal>

                {(kategoriAda.length > 1 || semuaTitik > 0) && (
                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                        {kategoriAda.length > 1 ? (
                            <div
                                role="group"
                                aria-label="Saring menurut kategori"
                                className="flex flex-wrap gap-2"
                            >
                                {['', ...kategoriAda].map((k) => {
                                    const aktif = kategori === k;

                                    return (
                                        <button
                                            key={k || 'semua'}
                                            type="button"
                                            aria-pressed={aktif}
                                            onClick={() => {
                                                setKategori(k);
                                                setTerpilih(null);
                                            }}
                                            className={cn(
                                                'inline-flex min-h-11 items-center rounded-full border-[1.5px] px-4 text-[0.9375rem] font-semibold transition-colors',
                                                aktif
                                                    ? 'border-sand bg-sand text-navy-deep'
                                                    : 'border-white/50 text-white hover:border-white',
                                            )}
                                        >
                                            {k === '' ? 'Semua' : k}
                                        </button>
                                    );
                                })}
                            </div>
                        ) : (
                            <span />
                        )}

                        {semuaTitik > 0 && (
                            <div
                                role="group"
                                aria-label="Tampilan"
                                className="flex rounded-lg border-[1.5px] border-white/50 p-1 lg:hidden"
                            >
                                {(
                                    [
                                        ['daftar', 'Daftar', List],
                                        ['peta', 'Peta', IkonPeta],
                                    ] as const
                                ).map(([nilai, label, Ikon]) => (
                                    <button
                                        key={nilai}
                                        type="button"
                                        aria-pressed={tampil === nilai}
                                        onClick={() => setTampil(nilai)}
                                        className={cn(
                                            'inline-flex min-h-10 items-center gap-2 rounded-md px-4 text-[0.9375rem] font-semibold transition-colors',
                                            tampil === nilai
                                                ? 'bg-white text-navy'
                                                : 'text-white',
                                        )}
                                    >
                                        <Ikon
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        {label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {destinasi.length === 0 && (
                    <p className="mt-8 rounded-xl border border-dashed border-white/40 p-8 text-center text-[1.0625rem] text-mist-soft">
                        Belum ada destinasi yang ditampilkan. Destinasi muncul
                        di sini setelah diisi lewat CMS.
                    </p>
                )}

                <div
                    className={cn(
                        'mt-8 grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-x-8',
                        destinasi.length === 0 && 'hidden',
                    )}
                >
                    <ul
                        aria-label="Daftar destinasi"
                        className={cn(
                            'flex flex-col gap-5 lg:col-span-5',
                            tampil === 'peta' &&
                                semuaTitik > 0 &&
                                'hidden lg:flex',
                        )}
                    >
                        {tampilkan.length === 0 && destinasi.length > 0 && (
                            <li className="rounded-xl border border-dashed border-white/40 p-8 text-center text-[1rem] text-mist-soft">
                                Tidak ada destinasi di kategori ini.
                            </li>
                        )}
                        {tampilkan.map((d) => (
                            <li key={d.id}>
                                <KartuDestinasi
                                    destinasi={d}
                                    nomor={nomor[d.id] ?? null}
                                    aktif={terpilih === d.id}
                                    onPilih={pilihDariKartu}
                                    onBuka={setDibuka}
                                />
                            </li>
                        ))}
                    </ul>

                    <div
                        className={cn(
                            'relative h-[30rem] overflow-hidden rounded-xl bg-navy ring-2 ring-white/10 lg:sticky lg:top-24 lg:col-span-7 lg:block lg:h-[min(42rem,calc(100dvh-8rem))]',
                            semuaTitik === 0
                                ? 'hidden lg:block'
                                : tampil === 'daftar' && 'hidden',
                        )}
                    >
                        {semuaTitik > 0 ? (
                            <>
                                <Suspense
                                    fallback={
                                        <div className="flex h-full items-center justify-center text-[0.9375rem] text-mist-soft">
                                            Memuat peta...
                                        </div>
                                    }
                                >
                                    <PetaLeaflet
                                        titik={titik}
                                        nomor={nomor}
                                        terpilih={terpilih}
                                        onPilih={pilih}
                                    />
                                </Suspense>

                                {dipilih && (
                                    <div className="absolute inset-x-3 bottom-3 z-[500] flex flex-col gap-3 rounded-lg bg-cream p-4 text-ink shadow-md sm:inset-x-auto sm:bottom-4 sm:left-4 sm:w-[22rem]">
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
                                                <p className="text-[0.875rem] text-ink-muted">
                                                    {dipilih.category}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setDibuka(dipilih)
                                                }
                                                className="inline-flex min-h-11 items-center rounded-lg bg-navy px-4 text-[0.9375rem] font-semibold text-white hover:bg-navy-deep"
                                            >
                                                Lihat detail
                                            </button>
                                            <TombolGoogleMaps
                                                destinasi={dipilih}
                                                teks="Google Maps"
                                                className="inline-flex min-h-11 items-center gap-2 rounded-lg border-[1.5px] border-navy px-4 text-[0.9375rem] font-semibold text-navy no-underline hover:bg-navy hover:text-white"
                                            />
                                        </div>
                                    </div>
                                )}

                                {!dipilih && (
                                    <p className="pointer-events-none absolute bottom-3 left-3 z-[500] flex items-center gap-2 rounded-md bg-cream px-3 py-2 text-[0.8125rem] font-medium text-navy shadow-sm">
                                        <MapPin
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        Pilih penanda untuk melihat destinasi
                                    </p>
                                )}
                            </>
                        ) : (
                            <PetaKosong destinasi={destinasi} />
                        )}
                    </div>
                </div>
            </Container>

            <DetailDestinasi
                destinasi={dibuka}
                onTutup={() => setDibuka(null)}
            />
        </section>
    );
}
