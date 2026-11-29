import { Head, Link } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { ArusTengah, CoastOrnament } from '@/components/home/ornaments';
import { Photo, PhotoCredit } from '@/components/home/photo';
import {
    AppLink,
    Container,
    Reveal,
    SampleBadge,
    buttonClass,
    textLinkClass,
} from '@/components/home/primitives';
import { PetaDesa } from '@/components/peta/peta-desa';
import type { KategoriDesa, TitikDesa } from '@/components/peta/peta-desa-tipe';
import {
    BlokDestinasi,
    DetailDestinasi,
    KartuDestinasi,
} from '@/components/potensi/wisata';
import { alamPesisir, pages } from '@/data/homepage';
import { adaTitik } from '@/lib/peta';
import { cn } from '@/lib/utils';
import type { Destinasi } from '@/types/potensi';

const deskripsi =
    'Wisata pesisir Desa Marga Mulya: destinasi, panduan kunjungan, dan lokasinya di peta, lengkap dengan alam mangrove dan kehidupan nelayan.';

export default function Wisata({
    destinasi,
    titikPeta = [],
    kategoriPeta = [],
    pusat,
}: {
    destinasi: Destinasi[];
    titikPeta?: TitikDesa[];
    kategoriPeta?: KategoriDesa[];
    pusat: [number, number];
}) {
    const [fokus, setFokus] = useState<{ id: string; n: number } | null>(null);
    const [kategori, setKategori] = useState('');
    const [dibuka, setDibuka] = useState<Destinasi | null>(null);

    const kategoriAda = useMemo(
        () => Array.from(new Set(destinasi.map((d) => d.category))),
        [destinasi],
    );

    const adaSampel = destinasi.some((d) => d.isSample);
    const bisaMenyaring = destinasi.length > 2 && kategoriAda.length > 1;
    const tampil = destinasi.filter(
        (d) => kategori === '' || d.category === kategori,
    );

    // Semua destinasi bertitik ikut di peta, bersama ATM, masjid, sekolah, dan tempat lain.
    const titik: TitikDesa[] = useMemo(
        () => [
            ...destinasi.filter(adaTitik).map((d) => ({
                id: `wisata-${d.id}`,
                name: d.name,
                category: 'wisata',
                categoryLabel: 'Wisata',
                note: d.summary,
                address: d.address,
                hours: d.hours,
                lat: d.lat as number,
                lng: d.lng as number,
                isSample: d.isSample,
            })),
            ...titikPeta,
        ],
        [destinasi, titikPeta],
    );

    function lihatDiPeta(id: number) {
        setDibuka(null);
        setFokus((f) => ({ id: `wisata-${id}`, n: (f?.n ?? 0) + 1 }));
        document
            .getElementById('peta')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    return (
        <>
            <Head title="Wisata Desa">
                <meta name="description" content={deskripsi} />
            </Head>

            {/* Hero: foto lanskap penuh, panel judul menimpa tepi bawahnya. */}
            <header>
                <div className="bg-cream">
                    <Container>
                        <nav aria-label="Jejak halaman">
                            <ol className="flex flex-wrap items-center gap-2 py-1 text-[0.875rem] text-ink-muted">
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
                                    Wisata Desa
                                </li>
                            </ol>
                        </nav>
                    </Container>
                </div>

                <Photo
                    image="heroMangrove"
                    sizes="100vw"
                    priority
                    showTag
                    tagPosition="top-right"
                    className="h-[19rem] sm:h-[27rem] lg:h-[34rem]"
                />

                <Container className="relative">
                    <div className="-mt-24 flex flex-col gap-6 sm:-mt-44 lg:flex-row lg:items-end lg:justify-between">
                        <div className="relative z-10 flex max-w-[38rem] flex-col gap-4 rounded-xl bg-navy p-6 text-white sm:p-10">
                            <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-sand uppercase">
                                Wisata Desa
                            </p>
                            <h1 className="font-display text-[clamp(2rem,4.2vw,3rem)] leading-[1.05] font-bold tracking-[-0.015em] text-balance">
                                Wisata pesisir Marga Mulya
                            </h1>
                            <p className="mm-muted-dark text-[1.0625rem] leading-[1.65] text-mist-soft sm:text-[1.1875rem]">
                                Pantai, mangrove, dan kehidupan nelayan.
                            </p>
                            <div className="flex flex-wrap gap-3 pt-2">
                                <a
                                    href="#destinasi"
                                    className="inline-flex min-h-12 items-center justify-center rounded-lg bg-cream px-6 text-[0.9375rem] font-semibold text-navy no-underline transition-colors hover:bg-white"
                                >
                                    Lihat destinasi
                                </a>
                                {titik.length > 0 && (
                                    <a
                                        href="#peta"
                                        className={buttonClass('outline-light')}
                                    >
                                        Lihat peta
                                    </a>
                                )}
                            </div>
                        </div>
                        <PhotoCredit
                            image="heroMangrove"
                            className="lg:max-w-[20rem] lg:pb-1 lg:text-right"
                        />
                    </div>
                </Container>
            </header>

            <section
                id="destinasi"
                aria-labelledby="destinasi-title"
                className="relative scroll-mt-20 overflow-hidden bg-cream py-10 sm:py-14"
            >
                <CoastOrnament shape={6} corner="top-left" anchor="middle" />
                <ArusTengah variant={2} />
                <Container className="relative">
                    <Reveal className="mb-12 flex flex-col gap-5 lg:mb-14">
                        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
                            <div className="flex flex-col gap-3">
                                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                    <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                                        Destinasi
                                    </p>
                                    {adaSampel && <SampleBadge />}
                                </div>
                                <h2
                                    id="destinasi-title"
                                    className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.1] font-bold tracking-[-0.01em] text-balance text-navy"
                                >
                                    {destinasi.length === 1
                                        ? 'Destinasi unggulan desa'
                                        : 'Destinasi wisata desa'}
                                </h2>
                            </div>

                            {bisaMenyaring && (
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
                                                onClick={() => setKategori(k)}
                                                className={cn(
                                                    'inline-flex min-h-11 items-center rounded-full border-[1.5px] px-4 text-[0.9375rem] font-semibold transition-colors',
                                                    aktif
                                                        ? 'border-navy bg-navy text-white'
                                                        : 'border-steel bg-white text-navy hover:border-navy',
                                                )}
                                            >
                                                {k === '' ? 'Semua' : k}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                        {adaSampel && (
                            <p className="mm-muted max-w-[40rem] text-[0.9375rem] leading-relaxed text-ink-muted">
                                Destinasi berlabel Data Contoh hanya gambaran
                                tampilan. Nama, jam buka, tiket, dan lokasinya
                                belum dikonfirmasi Pemerintah Desa.
                            </p>
                        )}
                    </Reveal>

                    {destinasi.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-steel bg-white p-10 text-center text-[1.0625rem] text-ink">
                            Belum ada destinasi yang ditampilkan. Destinasi
                            muncul di sini setelah diisi lewat CMS.
                        </p>
                    ) : destinasi.length === 1 ? (
                        <Reveal>
                            <BlokDestinasi
                                destinasi={destinasi[0]}
                                nomor={null}
                                onLihatPeta={lihatDiPeta}
                            />
                        </Reveal>
                    ) : (
                        <ul
                            className={cn(
                                'grid gap-5 sm:gap-6',
                                destinasi.length === 2
                                    ? 'mx-auto max-w-[60rem] md:grid-cols-2'
                                    : 'sm:grid-cols-2 lg:grid-cols-3',
                            )}
                        >
                            {tampil.map((d, i) => (
                                <Reveal
                                    as="li"
                                    key={d.id}
                                    delay={Math.min(i, 5) * 60}
                                    className="h-full"
                                >
                                    <KartuDestinasi
                                        destinasi={d}
                                        nomor={null}
                                        onBuka={setDibuka}
                                        onLihatPeta={lihatDiPeta}
                                    />
                                </Reveal>
                            ))}
                        </ul>
                    )}
                </Container>
            </section>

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
                    <div className="mb-6 flex max-w-[40rem] flex-col gap-3">
                        <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                            Peta wisata
                        </p>
                        <h2
                            id="peta-title"
                            className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.1] font-bold tracking-[-0.01em] text-balance text-navy"
                        >
                            Destinasi dan fasilitas di sekitarnya
                        </h2>
                        <p className="mm-muted text-[1.0625rem] leading-[1.65] text-ink-muted">
                            Pilih titik untuk melihat keterangan dan rute.
                        </p>
                    </div>
                    <PetaDesa
                        titik={titik}
                        kategori={kategoriPeta}
                        pusat={pusat}
                        fokus={fokus}
                        onDetail={(id) =>
                            setDibuka(
                                destinasi.find(
                                    (d) => `wisata-${d.id}` === id,
                                ) ?? null,
                            )
                        }
                    />
                </Container>
            </section>

            <DetailDestinasi
                destinasi={dibuka}
                nomor={null}
                onTutup={() => setDibuka(null)}
                onLihatPeta={lihatDiPeta}
            />

            <section
                id="pesisir"
                aria-labelledby="pesisir-title"
                className="relative scroll-mt-20 overflow-hidden border-t border-stone bg-white py-10 sm:py-14"
            >
                <CoastOrnament shape={5} corner="bottom-right" />
                <ArusTengah variant={3} posisi="atas" />
                <Container className="relative">
                    <Reveal className="mb-10 flex max-w-[40rem] flex-col gap-3 lg:mb-12">
                        <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                            {alamPesisir.eyebrow}
                        </p>
                        <h2
                            id="pesisir-title"
                            className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.1] font-bold tracking-[-0.01em] text-balance text-navy"
                        >
                            {alamPesisir.title}
                        </h2>
                        <p className="mm-muted text-[1.0625rem] leading-[1.65] text-ink-muted">
                            {alamPesisir.description}
                        </p>
                    </Reveal>

                    <ul className="grid gap-x-10 gap-y-12 md:grid-cols-2">
                        {alamPesisir.items.map((item) => (
                            <Reveal
                                as="li"
                                key={item.id}
                                className="group flex flex-col gap-5"
                            >
                                {item.image && (
                                    <figure>
                                        <Photo
                                            image={item.image}
                                            sizes="(min-width: 768px) 46vw, 100vw"
                                            zoom
                                            showTag
                                            className="aspect-[4/3] rounded-xl"
                                        />
                                        <figcaption className="mt-3">
                                            <PhotoCredit image={item.image} />
                                        </figcaption>
                                    </figure>
                                )}
                                <div className="flex flex-col gap-2.5">
                                    <h3 className="font-display text-[1.5rem] leading-snug font-bold text-navy">
                                        {item.title}
                                    </h3>
                                    <p className="max-w-[34rem] text-[1.0625rem] leading-[1.7] text-ink">
                                        {item.detail}
                                    </p>
                                    {item.link && (
                                        <AppLink
                                            href={item.link.href}
                                            className={textLinkClass(
                                                'self-start',
                                            )}
                                        >
                                            {item.link.label} →
                                        </AppLink>
                                    )}
                                </div>
                            </Reveal>
                        ))}
                    </ul>
                </Container>
            </section>

            <section
                aria-label="Produk warga"
                className="relative overflow-hidden border-t border-stone bg-cream py-10 sm:py-12"
            >
                <CoastOrnament shape={2} corner="bottom-right" size="sm" />
                <Container className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-col gap-1.5">
                        <p className="font-display text-[1.375rem] leading-snug font-bold text-navy">
                            Bawa pulang buatan warga
                        </p>
                        <p className="mm-muted text-[1rem] text-ink-muted">
                            Kerajinan dan olahan pangan dari pesisir ada di
                            katalog UMKM Desa.
                        </p>
                    </div>
                    <AppLink
                        href={pages.umkm}
                        className={buttonClass('outline', 'shrink-0')}
                    >
                        Lihat UMKM Desa
                        <span aria-hidden="true">→</span>
                    </AppLink>
                </Container>
            </section>
        </>
    );
}
