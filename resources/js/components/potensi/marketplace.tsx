import { PackageSearch, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
    Container,
    Reveal,
    SampleBadge,
    buttonClass,
} from '@/components/home/primitives';
import { cn } from '@/lib/utils';
import type { Produk } from '@/types/potensi';
import { FotoCms, KreditFoto } from './foto';
import { DetailProduk, Harga, KartuProduk, TombolWhatsapp } from './produk';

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

/** Produk unggulan: satu blok besar sebagai titik fokus etalase. */
function BlokUnggulan({
    produk,
    onBuka,
}: {
    produk: Produk;
    onBuka: (produk: Produk) => void;
}) {
    return (
        <Reveal className="mb-10 overflow-hidden rounded-2xl bg-navy text-white lg:mb-12">
            <div className="grid lg:grid-cols-12">
                <figure className="group flex flex-col lg:col-span-6">
                    <FotoCms
                        foto={produk}
                        alt={produk.name}
                        sizes="(min-width: 1024px) 600px, 100vw"
                        showTag
                        zoom
                        className="aspect-[4/3] lg:aspect-auto lg:min-h-[26rem] lg:flex-1"
                    />
                    <figcaption className="bg-navy-deep px-6 py-2.5">
                        <KreditFoto foto={produk} tone="dark" />
                    </figcaption>
                </figure>
                <div className="flex flex-col justify-center gap-5 p-6 sm:p-10 lg:col-span-6 lg:p-12">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-sand uppercase">
                            Produk unggulan
                        </p>
                        <span className="rounded-[4px] border border-white/40 px-2.5 py-1.5 text-[0.75rem] leading-none font-semibold">
                            {produk.category}
                        </span>
                        {produk.isSample && (
                            <SampleBadge tone="dark">Data Contoh</SampleBadge>
                        )}
                    </div>
                    <div className="flex flex-col gap-2">
                        <h3 className="font-display text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.1] font-bold text-balance">
                            {produk.name}
                        </h3>
                        <p className="mm-muted-dark text-[1rem] text-mist-soft">
                            {produk.maker ?? 'Pelaku UMKM Desa Marga Mulya'}
                        </p>
                    </div>
                    <Harga produk={produk} tone="dark" besar />
                    <p className="mm-muted-dark max-w-[34rem] text-[1.0625rem] leading-[1.7] text-mist-soft">
                        {produk.description}
                    </p>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                        <TombolWhatsapp
                            produk={produk}
                            varian="terang"
                            className="sm:w-auto sm:min-w-[15rem]"
                        />
                        <button
                            type="button"
                            onClick={() => onBuka(produk)}
                            className={buttonClass(
                                'outline-light',
                                'sm:min-w-[10rem]',
                            )}
                        >
                            Lihat detail
                        </button>
                    </div>
                </div>
            </div>
        </Reveal>
    );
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
    const unggulan = produk.find((p) => p.featured) ?? null;

    const hitungan = useMemo(() => {
        const peta = new Map<string, number>();

        for (const p of produk) {
            peta.set(p.category, (peta.get(p.category) ?? 0) + 1);
        }

        return peta;
    }, [produk]);

    // Kategori yang punya produk saja yang ditawarkan sebagai penyaring.
    const kategoriAda = kategori.filter((k) => (hitungan.get(k) ?? 0) > 0);

    const hasil = produk.filter(
        (p) => (pilihan === '' || p.category === pilihan) && cocok(p, kata),
    );
    const daftar = menyaring
        ? hasil
        : hasil.filter((p) => p.id !== unggulan?.id);
    const adaSampel = produk.some((p) => p.isSample);

    function bersihkan() {
        setKueri('');
        setPilihan('');
    }

    return (
        <section
            id="umkm"
            aria-labelledby="umkm-title"
            className="relative bg-wash pt-16 pb-20 sm:pt-20 sm:pb-24 lg:pt-24 lg:pb-28"
        >
            <Container>
                <Reveal className="border-t-[3px] border-navy pt-6">
                    <div className="grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-10">
                        <div className="flex flex-col gap-4 lg:col-span-7">
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                                    Pasar desa
                                </p>
                                {adaSampel && <SampleBadge />}
                            </div>
                            <h2
                                id="umkm-title"
                                className="font-display text-[clamp(2rem,4vw,3rem)] leading-[1.05] font-bold tracking-[-0.015em] text-balance text-navy"
                            >
                                Produk UMKM warga Marga Mulya
                            </h2>
                        </div>
                        <p className="mm-muted text-[1.0625rem] leading-[1.65] text-ink-muted lg:col-span-5 lg:pb-1">
                            Pesan langsung ke pembuatnya lewat WhatsApp, tanpa
                            perantara dan tanpa potongan.
                            {adaSampel &&
                                ' Produk berlabel Data Contoh hanya gambaran tampilan; produk, harga, dan kontak asli diisi pelaku UMKM lewat CMS.'}
                        </p>
                    </div>
                </Reveal>

                <div className="mt-10 lg:mt-12">
                    {unggulan && !menyaring && (
                        <BlokUnggulan produk={unggulan} onBuka={setDibuka} />
                    )}

                    {produk.length > 1 && (
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div className="relative lg:w-[22rem]">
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
                                    onChange={(e) => setKueri(e.target.value)}
                                    placeholder="Cari produk atau nama usaha"
                                    autoComplete="off"
                                    className="min-h-12 w-full rounded-lg border-[1.5px] border-steel bg-white pr-4 pl-12 text-[1rem] text-ink placeholder:text-ink-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                                />
                            </div>

                            {kategoriAda.length > 0 && (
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
                                                onClick={() => setPilihan(k)}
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
                            )}
                        </div>
                    )}

                    <p
                        role="status"
                        aria-live="polite"
                        className={cn(
                            'mm-muted mt-5 text-[0.9375rem] text-ink-muted',
                            produk.length === 0 && 'sr-only',
                        )}
                    >
                        {menyaring
                            ? `${hasil.length} produk cocok dari ${produk.length}`
                            : `${produk.length} produk dari pelaku UMKM desa`}
                    </p>

                    {daftar.length === 0 &&
                    unggulan &&
                    !menyaring ? null : daftar.length > 0 ? (
                        <ul className="mt-5 grid gap-4 min-[480px]:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                            {daftar.map((p) => (
                                <li key={p.id}>
                                    <KartuProduk
                                        produk={p}
                                        onBuka={setDibuka}
                                    />
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="mt-5 flex flex-col items-center gap-4 rounded-xl border border-dashed border-steel bg-white px-6 py-14 text-center">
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
                                    <X className="size-4" aria-hidden="true" />
                                    Hapus pencarian
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </Container>

            <DetailProduk produk={dibuka} onTutup={() => setDibuka(null)} />
        </section>
    );
}
