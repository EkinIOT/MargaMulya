import { Link } from '@inertiajs/react';
import { PackageSearch, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
    Container,
    Eyebrow,
    Reveal,
    SampleBadge,
    buttonClass,
} from '@/components/home/primitives';
import { CoastOrnament } from '@/components/home/ornaments';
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

/**
 * Lebar dan jumlah kolom mengikuti jumlah produk di katalog, bukan hasil
 * penyaringan, supaya tata letak tidak berpindah saat orang mengetik.
 * Katalog kecil dipusatkan dengan ukuran kartu yang sama seperti katalog penuh.
 */
function tataLetak(total: number) {
    if (total <= 2) {
        return {
            wadah: 'mx-auto max-w-[48rem]',
            grid: 'sm:grid-cols-2',
        };
    }

    if (total === 3) {
        return { wadah: '', grid: 'sm:grid-cols-2 lg:grid-cols-3' };
    }

    return {
        wadah: '',
        grid: 'min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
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
    const hasil = produk.filter(
        (p) => (pilihan === '' || p.category === pilihan) && cocok(p, kata),
    );
    const { wadah, grid } = tataLetak(produk.length);

    function bersihkan() {
        setKueri('');
        setPilihan('');
    }

    return (
        <>
            <header className="relative overflow-hidden border-b border-stone bg-white pt-8 pb-10 sm:pt-10 sm:pb-12 lg:pt-12 lg:pb-14">
                <CoastOrnament shape={1} corner="top-right" />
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

                    <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-x-10">
                        <div className="flex flex-col gap-4 lg:col-span-7">
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                <Eyebrow>Katalog warga</Eyebrow>
                                {adaSampel && <SampleBadge />}
                            </div>
                            <h1 className="font-display text-[clamp(1.875rem,3.6vw,2.75rem)] leading-[1.06] font-bold tracking-[-0.015em] text-balance text-navy">
                                UMKM Desa Marga Mulya
                            </h1>
                            <p className="mm-muted max-w-[38rem] text-[1.0625rem] leading-[1.65] text-ink-muted sm:text-[1.1875rem]">
                                Produk buatan warga pesisir. Pilih produknya,
                                lalu pesan langsung ke penjual lewat WhatsApp.
                                {adaSampel &&
                                    ' Produk berlabel Data Contoh hanya gambaran tampilan sampai pelaku UMKM mengisinya lewat CMS.'}
                            </p>
                        </div>

                        {bisaMenyaring && (
                            <div className="lg:col-span-5">
                                <label
                                    htmlFor="cari-produk"
                                    className="mb-2 block text-[0.875rem] font-semibold text-navy"
                                >
                                    Cari produk
                                </label>
                                <div className="relative">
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
                                        placeholder="Nama produk atau usaha"
                                        autoComplete="off"
                                        className="min-h-12 w-full rounded-lg border-[1.5px] border-steel bg-white pr-4 pl-12 text-[1rem] text-ink placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </Container>
            </header>

            <section
                id="katalog"
                aria-label="Katalog produk"
                className="relative overflow-hidden bg-cream py-10 sm:py-12 lg:py-14"
            >
                <CoastOrnament shape={6} corner="bottom-left" />
                <Container className="relative">
                    <div className={wadah}>
                        {bisaMenyaring && (
                            <div className="mb-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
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
                                                            : hitungan.get(k)}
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
                        )}

                        {hasil.length > 0 ? (
                            <ul
                                className={cn(
                                    'grid gap-4 sm:gap-5 lg:gap-6',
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
