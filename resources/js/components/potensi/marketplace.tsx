import { Link } from '@inertiajs/react';
import { ChevronDown, PackageSearch, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
    Container,
    Eyebrow,
    Reveal,
    SampleBadge,
    buttonClass,
    textLinkClass,
} from '@/components/home/primitives';
import { ArusTengah, CoastOrnament } from '@/components/home/ornaments';
import { cn } from '@/lib/utils';
import type { Produk } from '@/types/potensi';
import { DetailProduk, KartuProduk } from './produk';

function cocok(produk: Produk, kata: string): boolean {
    if (kata === '') {
        return true;
    }

    return [
        produk.name,
        produk.maker ?? '',
        produk.description,
        produk.category,
    ]
        .join(' ')
        .toLowerCase()
        .includes(kata);
}

type Urutan = 'katalog' | 'termurah' | 'termahal' | 'nama';

const pilihanUrutan: { nilai: Urutan; label: string }[] = [
    { nilai: 'katalog', label: 'Urutan katalog' },
    { nilai: 'termurah', label: 'Harga terendah' },
    { nilai: 'termahal', label: 'Harga tertinggi' },
    { nilai: 'nama', label: 'Nama A-Z' },
];

/** Produk tanpa harga selalu di urutan akhir saat diurutkan menurut harga. */
function urutkan(daftar: Produk[], urutan: Urutan): Produk[] {
    if (urutan === 'katalog') {
        return daftar;
    }

    const salinan = [...daftar];

    if (urutan === 'nama') {
        return salinan.sort((a, b) => a.name.localeCompare(b.name, 'id'));
    }

    const arah = urutan === 'termurah' ? 1 : -1;

    return salinan.sort((a, b) => {
        if (a.price === null && b.price === null) {
            return 0;
        }

        if (a.price === null) {
            return 1;
        }

        if (b.price === null) {
            return -1;
        }

        return (a.price - b.price) * arah;
    });
}

/**
 * Lebar dan jumlah kolom mengikuti jumlah produk di katalog, bukan hasil
 * penyaringan, supaya tata letak tidak berpindah saat orang mengetik.
 * Katalog kecil dipusatkan; dari tiga produk, HP memakai dua kolom.
 */
function tataLetak(total: number) {
    if (total <= 2) {
        return {
            wadah: 'mx-auto max-w-[48rem]',
            grid: 'sm:grid-cols-2',
        };
    }

    if (total === 3) {
        return { wadah: '', grid: 'grid-cols-2 md:grid-cols-3' };
    }

    return {
        wadah: '',
        grid: 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4',
    };
}

export function Marketplace({
    produk,
    kategori,
}: {
    produk: Produk[];
    kategori: string[];
}) {
    const [kueri, setKueri] = useState('');
    const [pilihan, setPilihan] = useState('');
    const [urutan, setUrutan] = useState<Urutan>('katalog');
    const [dibuka, setDibuka] = useState<Produk | null>(null);

    const kata = kueri.trim().toLowerCase();
    const menyaring = kata !== '' || pilihan !== '';
    const adaSampel = produk.some((p) => p.isSample);
    const bisaMenyaring = produk.length > 1;

    const hitungan = useMemo(() => {
        const peta = new Map<string, number>();

        for (const p of produk) {
            peta.set(p.category, (peta.get(p.category) ?? 0) + 1);
        }

        return peta;
    }, [produk]);

    // Hanya kategori yang punya produk yang ditawarkan sebagai penyaring.
    const kategoriAda = kategori.filter((k) => (hitungan.get(k) ?? 0) > 0);
    const hasil = urutkan(
        produk.filter(
            (p) => (pilihan === '' || p.category === pilihan) && cocok(p, kata),
        ),
        urutan,
    );
    const { wadah, grid } = tataLetak(produk.length);

    function bersihkan() {
        setKueri('');
        setPilihan('');
        setUrutan('katalog');
    }

    return (
        <>
            <header className="relative overflow-hidden border-b border-stone bg-white pt-8 pb-10 sm:pt-10 sm:pb-12 lg:pt-12 lg:pb-14">
                <CoastOrnament
                    shape={4}
                    corner="top-right"
                    className="opacity-65"
                />
                <ArusTengah variant={2} posisi="bawah" className="opacity-65" />
                <Container className="relative">
                    <nav aria-label="Jejak halaman" className="mb-6">
                        <ol className="flex flex-wrap items-center gap-2 text-[0.875rem] text-ink-muted">
                            <li>
                                <Link
                                    href="/"
                                    className="mm-muted inline-flex min-h-11 items-center underline-offset-4 hover:text-navy hover:underline"
                                >
                                    Beranda
                                </Link>
                            </li>
                            <li aria-hidden="true">/</li>
                            <li>Potensi Desa</li>
                            <li aria-hidden="true">/</li>
                            <li
                                aria-current="page"
                                className="font-semibold text-navy"
                            >
                                UMKM Desa
                            </li>
                        </ol>
                    </nav>

                    <div className="grid gap-8">
                        <div className="flex max-w-[44rem] flex-col gap-4">
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                <Eyebrow>Katalog warga</Eyebrow>
                                {adaSampel && <SampleBadge />}
                            </div>
                            <h1 className="font-display text-[clamp(1.875rem,3.6vw,2.75rem)] leading-[1.06] font-bold tracking-[-0.015em] text-balance text-navy">
                                UMKM Desa Marga Mulya
                            </h1>
                            <p className="mm-muted max-w-[38rem] text-[1.0625rem] leading-[1.65] text-ink-muted sm:text-[1.1875rem]">
                                Produk warga, pesan langsung lewat WhatsApp.
                            </p>
                            <a
                                href="#ajukan-produk"
                                className={textLinkClass('self-start')}
                            >
                                Punya produk? Ajukan ke katalog →
                            </a>
                        </div>
                    </div>
                </Container>
            </header>

            <section
                id="katalog"
                aria-label="Katalog produk"
                className="relative overflow-hidden bg-cream py-10 sm:py-12 lg:py-14"
            >
                <Container className="relative">
                    <div className={wadah}>
                        {bisaMenyaring && (
                            <div className="mb-6 flex flex-col gap-4 rounded-xl border border-stone bg-white p-3 sm:p-4">
                                <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
                                    <div className="relative">
                                        <label
                                            htmlFor="cari-produk"
                                            className="sr-only"
                                        >
                                            Cari produk
                                        </label>
                                        <Search
                                            className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-steel"
                                            aria-hidden="true"
                                        />
                                        <input
                                            id="cari-produk"
                                            type="search"
                                            value={kueri}
                                            onChange={(e) =>
                                                setKueri(e.target.value)
                                            }
                                            placeholder="Cari nama produk atau usaha"
                                            autoComplete="off"
                                            className="min-h-12 w-full rounded-lg border-[1.5px] border-steel bg-white pr-4 pl-12 text-[1rem] text-ink placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                                        />
                                    </div>
                                    <div className="relative sm:w-56">
                                        <label
                                            htmlFor="urut-produk"
                                            className="sr-only"
                                        >
                                            Urutkan produk
                                        </label>
                                        <select
                                            id="urut-produk"
                                            value={urutan}
                                            onChange={(e) =>
                                                setUrutan(
                                                    e.target.value as Urutan,
                                                )
                                            }
                                            className="min-h-12 w-full appearance-none rounded-lg border-[1.5px] border-steel bg-white pr-10 pl-4 text-[1rem] text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                                        >
                                            {pilihanUrutan.map((o) => (
                                                <option
                                                    key={o.nilai}
                                                    value={o.nilai}
                                                >
                                                    {o.label}
                                                </option>
                                            ))}
                                        </select>
                                        <ChevronDown
                                            className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-steel"
                                            aria-hidden="true"
                                        />
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                                    {kategoriAda.length > 1 ? (
                                        <div
                                            role="group"
                                            aria-label="Saring menurut kategori"
                                            className="flex flex-wrap gap-2"
                                        >
                                            {['', ...kategoriAda].map((k) => {
                                                const aktif = pilihan === k;

                                                return (
                                                    <button
                                                        key={k || 'semua'}
                                                        type="button"
                                                        aria-pressed={aktif}
                                                        onClick={() =>
                                                            setPilihan(k)
                                                        }
                                                        className={cn(
                                                            'inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] px-4 text-[0.9375rem] font-semibold transition-colors',
                                                            aktif
                                                                ? 'border-navy bg-navy text-white'
                                                                : 'border-steel bg-white text-navy hover:border-navy',
                                                        )}
                                                    >
                                                        {k === '' ? 'Semua' : k}
                                                        <span
                                                            className={cn(
                                                                'text-[0.8125rem] font-medium tabular-nums',
                                                                aktif
                                                                    ? 'text-mist'
                                                                    : 'text-ink-muted',
                                                            )}
                                                        >
                                                            {k === ''
                                                                ? produk.length
                                                                : hitungan.get(
                                                                      k,
                                                                  )}
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <span />
                                    )}

                                    <p
                                        role="status"
                                        aria-live="polite"
                                        className="mm-muted text-[0.9375rem] text-ink-muted"
                                    >
                                        {menyaring
                                            ? `${hasil.length} dari ${produk.length} produk`
                                            : `${produk.length} produk`}
                                    </p>
                                </div>
                            </div>
                        )}

                        {hasil.length > 0 ? (
                            <ul
                                className={cn(
                                    'grid gap-3 sm:gap-5 lg:gap-6',
                                    produk.length === 1
                                        ? 'mx-auto max-w-3xl'
                                        : grid,
                                )}
                            >
                                {hasil.map((p, i) => (
                                    <Reveal
                                        as="li"
                                        key={p.id}
                                        delay={Math.min(i, 5) * 60}
                                        className="h-full"
                                    >
                                        <KartuProduk
                                            produk={p}
                                            onBuka={setDibuka}
                                            mendatar={produk.length === 1}
                                        />
                                    </Reveal>
                                ))}
                            </ul>
                        ) : (
                            <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-steel bg-white px-6 py-14 text-center">
                                <PackageSearch
                                    className="size-9 text-steel"
                                    aria-hidden="true"
                                />
                                <p className="max-w-[26rem] text-[1.0625rem] leading-relaxed text-ink">
                                    {produk.length === 0
                                        ? 'Belum ada produk yang ditampilkan. Produk muncul di sini setelah diisi lewat CMS.'
                                        : 'Tidak ada produk yang cocok. Coba kata lain atau lihat semua kategori.'}
                                </p>
                                {menyaring && (
                                    <button
                                        type="button"
                                        onClick={bersihkan}
                                        className={buttonClass(
                                            'outline',
                                            'min-h-11',
                                        )}
                                    >
                                        <X
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        Hapus pencarian
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </Container>
            </section>

            <DetailProduk produk={dibuka} onTutup={() => setDibuka(null)} />
        </>
    );
}
