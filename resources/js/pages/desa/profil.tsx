import { Head } from '@inertiajs/react';
import { ExternalLink, UserRound } from 'lucide-react';
import { useEffect } from 'react';
import { Photo, PhotoCredit } from '@/components/home/photo';
import { CoastOrnament } from '@/components/home/ornaments';
import { VillageMap } from '@/components/home/village-map';
import {
    AppLink,
    buttonClass,
    Container,
    PageHeader,
    Reveal,
    SampleBadge,
    textLinkClass,
    formatNumber,
} from '@/components/home/primitives';
import {
    history,
    pages,
    profile,
    profileSections,
    site,
    statistics,
} from '@/data/homepage';
import { useKontak } from '@/hooks/use-kontak';
import { cn } from '@/lib/utils';

type ProfilDesa = {
    sambutan: {
        naskah: string | null;
        nama: string | null;
        foto: string | null;
        dataContoh: boolean;
    };
    visi: string;
    visiDataContoh: boolean;
    misi: string[];
    sejarahNaskah: string | null;
    sejarahTimeline: {
        date: string;
        title: string;
        source: string | null;
    }[];
    perangkat: {
        id: string;
        title: string;
        roles: { jabatan: string; nama: string | null; foto: string | null }[];
    }[];
};

type Perangkat = ProfilDesa['perangkat'];

/** Foto orang. Bila belum ada foto dari CMS, tampil siluet netral, bukan foto karangan. */
function Potret({
    src,
    alt,
    className,
    ikon = 'size-1/3',
}: {
    src: string | null;
    alt: string;
    className?: string;
    ikon?: string;
}) {
    return (
        <div
            className={cn(
                'relative flex shrink-0 items-center justify-center overflow-hidden bg-tint text-steel',
                className,
            )}
        >
            {src ? (
                <img
                    src={src}
                    alt={alt}
                    loading="lazy"
                    className="absolute inset-0 size-full object-cover"
                />
            ) : (
                <UserRound className={ikon} aria-hidden="true" />
            )}
        </div>
    );
}

function KartuJabatan({
    jabatan,
    nama,
    foto,
    utama,
}: {
    jabatan: string;
    nama: string | null;
    foto: string | null;
    utama?: boolean;
}) {
    return (
        <div
            className={
                utama
                    ? 'mx-auto flex w-full max-w-[19rem] flex-col items-center rounded-lg bg-navy px-5 py-5 text-center text-white'
                    : 'mx-auto flex w-full max-w-[19rem] flex-col items-center rounded-lg border-2 border-navy bg-white px-5 py-4 text-center'
            }
        >
            <Potret
                src={foto}
                alt={nama ? `Foto ${nama}, ${jabatan}` : `Foto ${jabatan}`}
                className={cn(
                    'mb-3 rounded-full',
                    utama
                        ? 'size-24 ring-4 ring-sand'
                        : 'size-16 ring-2 ring-sky',
                )}
            />
            <p
                className={
                    utama
                        ? 'font-display text-[1.125rem] font-bold'
                        : 'font-display text-[1.0625rem] font-bold text-navy'
                }
            >
                {jabatan}
            </p>
            <p
                className={
                    utama
                        ? 'mt-0.5 text-[0.875rem] text-sky'
                        : 'mm-muted mt-0.5 text-[0.875rem] text-ink-muted'
                }
            >
                {nama ?? 'Nama menyusul'}
            </p>
        </div>
    );
}

/**
 * Bagan mengikuti hierarki pemerintahan desa: kelompok pertama (pimpinan) di puncak,
 * jabatan di dalamnya bertingkat ke bawah, lalu kelompok lain sejajar di bawahnya.
 */
function BaganPemerintahan({ perangkat }: { perangkat: Perangkat }) {
    const [puncak, ...bawah] = perangkat;

    if (!puncak) {
        return null;
    }

    const garis = (
        <div aria-hidden="true" className="mx-auto h-7 w-0.5 bg-navy" />
    );

    return (
        <div className="mt-12">
            <div className="flex flex-col">
                {puncak.roles.map((role, i) => (
                    <Reveal key={role.jabatan} delay={i * 80}>
                        {i > 0 && garis}
                        <KartuJabatan
                            jabatan={role.jabatan}
                            nama={role.nama}
                            foto={role.foto}
                            utama={i === 0}
                        />
                    </Reveal>
                ))}
            </div>

            {bawah.length > 0 && (
                <>
                    <div className="hidden lg:block">{garis}</div>
                    <div className="relative mt-10 lg:mt-0">
                        <div
                            aria-hidden="true"
                            className="absolute top-0 hidden h-0.5 bg-navy lg:block"
                            style={{
                                left: `${50 / bawah.length}%`,
                                right: `${50 / bawah.length}%`,
                            }}
                        />
                        <ul
                            className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:[grid-template-columns:repeat(var(--kolom),minmax(0,1fr))]"
                            style={
                                {
                                    '--kolom': bawah.length,
                                } as React.CSSProperties
                            }
                        >
                            {bawah.map((group, index) => (
                                <Reveal
                                    as="li"
                                    key={group.id}
                                    delay={index * 80}
                                    className="flex flex-col"
                                >
                                    <div
                                        aria-hidden="true"
                                        className="mx-auto hidden h-7 w-0.5 bg-navy lg:block"
                                    />
                                    <h3 className="mb-3 text-center text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                                        {group.title}
                                    </h3>
                                    <ul className="flex flex-col gap-3">
                                        {group.roles.map((role) => (
                                            <li key={role.jabatan}>
                                                <KartuJabatan
                                                    jabatan={role.jabatan}
                                                    nama={role.nama}
                                                    foto={role.foto}
                                                />
                                            </li>
                                        ))}
                                    </ul>
                                </Reveal>
                            ))}
                        </ul>
                    </div>
                </>
            )}
        </div>
    );
}

export default function Profil({ profil }: { profil: ProfilDesa }) {
    const kontak = useKontak();
    const penduduk = statistics.find((item) => item.id === 'penduduk');
    const luas = statistics.find((item) => item.id === 'luas');

    const facts = [
        { label: 'Desa', value: site.village },
        { label: 'Kecamatan', value: site.district },
        { label: 'Kabupaten', value: site.regency },
        { label: 'Provinsi', value: site.province },
        { label: 'Alamat kantor', value: kontak.address },
    ];

    // Buka langsung bagian yang diminta, misalnya /profil-desa#visi-misi.
    useEffect(() => {
        const id = window.location.hash.slice(1);

        if (id) {
            document.getElementById(id)?.scrollIntoView();
        }
    }, []);

    const heading =
        'font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.15] font-bold tracking-[-0.01em] text-navy';

    return (
        <>
            <Head title="Profil Desa">
                <meta name="description" content={profile.description} />
            </Head>

            <PageHeader
                ornament={5}
                eyebrow={profile.eyebrow}
                title={profile.title}
                description={profile.description}
            />

            <Container className="mb-10">
                <nav
                    aria-label="Bagian Profil Desa"
                    className="overflow-x-auto border-b border-stone"
                >
                    <ul className="flex min-w-max gap-7">
                        {profileSections.map((section) => (
                            <li key={section.id}>
                                <a
                                    href={`#${section.id}`}
                                    className="-mb-px inline-flex min-h-12 items-center border-b-2 border-transparent text-[1rem] text-ink-muted no-underline transition-colors hover:border-sand hover:text-navy"
                                >
                                    {section.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
            </Container>

            {/* Sekilas desa */}
            <section
                id="sekilas"
                aria-labelledby="sekilas-title"
                className="relative scroll-mt-24 overflow-hidden pb-12 sm:pb-16"
            >
                <CoastOrnament shape={5} corner="bottom-left" />
                <Container className="relative">
                    <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-x-14">
                        <Reveal as="figure" className="group lg:col-span-7">
                            <Photo
                                image={profile.image}
                                sizes="(min-width: 1024px) 58vw, 100vw"
                                zoom
                                className="aspect-[4/3] rounded-lg"
                            />
                            <figcaption className="mt-3">
                                <PhotoCredit image={profile.image} />
                            </figcaption>
                        </Reveal>

                        <Reveal className="lg:col-span-5">
                            <h2
                                id="sekilas-title"
                                className="font-display text-[clamp(1.75rem,3vw,2.375rem)] leading-[1.12] font-bold tracking-[-0.01em] text-navy"
                            >
                                Sekilas desa
                            </h2>
                            <p className="mt-4 text-[1.1875rem] leading-[1.6] text-ink">
                                {site.village} adalah desa pesisir di Kecamatan{' '}
                                {site.district}, Kabupaten {site.regency},{' '}
                                {site.province}.
                            </p>
                            <dl className="mt-8 divide-y divide-stone border-y border-stone">
                                {facts.map((fact) => (
                                    <div
                                        key={fact.label}
                                        className="grid gap-1 py-3.5 sm:grid-cols-[8rem_1fr] sm:gap-5"
                                    >
                                        <dt className="mm-muted text-[0.9375rem] text-ink-muted">
                                            {fact.label}
                                        </dt>
                                        <dd className="text-[1.0625rem] font-medium text-ink">
                                            {fact.value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </Reveal>
                    </div>
                </Container>
            </section>

            {/* Sambutan Kepala Desa */}
            <section
                id="sambutan"
                aria-labelledby="sambutan-title"
                className="relative scroll-mt-24 overflow-hidden border-y border-sky bg-wash py-12 sm:py-16"
            >
                <CoastOrnament shape={2} tone="wash" corner="top-right" />
                <Container className="relative grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-x-14">
                    <Reveal className="lg:col-span-4">
                        <figure className="mx-auto max-w-[22rem] lg:mx-0">
                            <Potret
                                src={profil.sambutan.foto}
                                alt={`Foto ${profil.sambutan.nama ?? 'Kepala Desa Marga Mulya'}, Kepala Desa`}
                                ikon="size-1/4"
                                className="aspect-[4/5] w-full rounded-lg"
                            />
                            <figcaption className="mt-4">
                                <p className="font-display text-[1.125rem] font-bold text-navy">
                                    {profil.sambutan.nama ??
                                        'Kepala Desa Marga Mulya'}
                                </p>
                                {profil.sambutan.nama && (
                                    <p className="mm-muted text-[0.9375rem] text-ink-muted">
                                        Kepala Desa Marga Mulya
                                    </p>
                                )}
                                {!profil.sambutan.foto && (
                                    <p className="mm-muted mt-1 text-[0.8125rem] text-ink-muted">
                                        Foto menyusul dari Pemerintah Desa
                                    </p>
                                )}
                            </figcaption>
                        </figure>
                    </Reveal>
                    <Reveal delay={100} className="lg:col-span-8">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            <h2 id="sambutan-title" className={heading}>
                                Sambutan Kepala Desa
                            </h2>
                            {profil.sambutan.dataContoh && <SampleBadge />}
                        </div>
                        {profil.sambutan.dataContoh && (
                            <p className="mm-muted mt-2 text-[0.9375rem] text-ink-muted">
                                Contoh isi. Sambutan resmi diisi Pemerintah Desa
                                lewat CMS.
                            </p>
                        )}
                        {profil.sambutan.naskah ? (
                            <div className="mt-8 flex flex-col gap-5 border-l-2 border-sand pl-6 text-[1.0625rem] leading-[1.75] text-ink sm:pl-8">
                                {profil.sambutan.naskah
                                    .split(/\n{2,}/)
                                    .map((paragraf, i) => (
                                        <p
                                            key={paragraf}
                                            className={
                                                i === 0
                                                    ? 'font-display text-[clamp(1.25rem,2vw,1.5rem)] leading-[1.5] font-medium text-navy'
                                                    : undefined
                                            }
                                        >
                                            {paragraf}
                                        </p>
                                    ))}
                            </div>
                        ) : (
                            <p className="mm-muted mt-8 text-[1.0625rem] text-ink-muted">
                                Sambutan Kepala Desa akan dimuat setelah
                                diterima dari Pemerintah Desa.
                            </p>
                        )}
                    </Reveal>
                </Container>
            </section>

            {/* Visi dan misi */}
            <section
                id="visi-misi"
                aria-labelledby="visi-title"
                className="mm-dark relative scroll-mt-24 overflow-hidden bg-navy py-16 text-white sm:py-24"
            >
                <CoastOrnament
                    shape={3}
                    tone="dark"
                    corner="bottom-left"
                    size="lg"
                />
                <Container className="relative flex flex-col gap-14">
                    <Reveal className="max-w-[56rem]">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            <h2
                                id="visi-title"
                                className="text-[0.8125rem] font-semibold tracking-[0.12em] text-sand uppercase"
                            >
                                Visi
                            </h2>
                            {profil.visiDataContoh && <SampleBadge />}
                        </div>
                        <p className="mt-5 font-display text-[clamp(1.625rem,3.4vw,2.75rem)] leading-[1.2] font-bold tracking-[-0.01em]">
                            {profil.visi}
                        </p>
                        {profil.visiDataContoh && (
                            <p className="mt-4 text-[0.9375rem] text-sky">
                                Contoh isi. Visi dan misi resmi diisi Pemerintah
                                Desa lewat CMS.
                            </p>
                        )}
                    </Reveal>
                    <div>
                        <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-sand uppercase">
                            Misi
                        </p>
                        <ol className="mt-6 grid gap-x-12 border-t border-white/25 sm:grid-cols-2">
                            {profil.misi.map((mission, index) => (
                                <Reveal
                                    as="li"
                                    key={mission}
                                    delay={(index % 2) * 80}
                                    className="flex gap-5 border-b border-white/25 py-5 text-[1.0625rem] leading-snug"
                                >
                                    <span className="w-10 shrink-0 font-display text-[1.75rem] leading-none font-bold text-sand tabular-nums">
                                        {String(index + 1).padStart(2, '0')}
                                    </span>
                                    {mission}
                                </Reveal>
                            ))}
                        </ol>
                    </div>
                </Container>
            </section>

            {/* Sejarah */}
            <section
                id="sejarah"
                aria-labelledby="sejarah-title"
                className="relative scroll-mt-24 overflow-hidden py-12 sm:py-16"
            >
                <CoastOrnament shape={4} corner="top-left" />
                <Container className="relative grid gap-12 lg:grid-cols-12 lg:gap-x-14">
                    <Reveal className="flex flex-col gap-5 lg:col-span-5">
                        <h2 id="sejarah-title" className={heading}>
                            Sejarah terbentuknya desa
                        </h2>
                        <div className="mm-muted flex flex-col gap-4 text-[1.0625rem] leading-[1.7] text-ink-muted">
                            {(profil.sejarahNaskah ?? history.pendingNote)
                                .split(/\n{2,}/)
                                .map((paragraf) => (
                                    <p key={paragraf}>{paragraf}</p>
                                ))}
                        </div>
                    </Reveal>
                    <Reveal delay={100} className="lg:col-span-7">
                        <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                            Garis waktu
                        </p>
                        <ol className="relative mt-6 flex flex-col border-l-2 border-sand">
                            {profil.sejarahTimeline.map((entry) => (
                                <li
                                    key={`${entry.date}-${entry.title}`}
                                    className="relative grid gap-1 pb-9 pl-8 last:pb-0 sm:grid-cols-[9rem_1fr] sm:gap-6"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="absolute top-2 -left-[0.5625rem] size-4 rounded-full border-[3px] border-cream bg-navy"
                                    />
                                    <p className="font-display text-[1.25rem] leading-tight font-bold text-navy">
                                        {entry.date}
                                    </p>
                                    <div>
                                        <p className="text-[1.0625rem] font-medium text-ink">
                                            {entry.title}
                                        </p>
                                        {entry.source && (
                                            <p className="mm-muted mt-1 text-[0.8125rem] text-ink-muted">
                                                Sumber: {entry.source}
                                            </p>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ol>
                    </Reveal>
                </Container>
            </section>

            {/* Wilayah, kependudukan, dan peta */}
            <section
                id="wilayah"
                aria-labelledby="angka-title"
                className="relative scroll-mt-24 overflow-hidden border-t border-stone bg-wash py-12 sm:py-16"
            >
                <span id="peta" className="absolute top-0 scroll-mt-24" />
                <Container className="relative grid gap-10 lg:grid-cols-12 lg:gap-x-12">
                    <Reveal className="flex flex-col gap-8 lg:col-span-4">
                        <div>
                            <h2 id="angka-title" className={heading}>
                                Wilayah dan kependudukan
                            </h2>
                            <p className="mm-muted mt-4 text-[1rem] leading-[1.65] text-ink-muted">
                                Angka dari BPS Kabupaten Tangerang. Rincian per
                                kelompok umur, pekerjaan, dan pendidikan ada di
                                halaman Informasi Desa.
                            </p>
                        </div>
                        <dl className="divide-y divide-sand/70 border-y-2 border-navy">
                            {[
                                penduduk && {
                                    id: 'p',
                                    nilai: formatNumber(penduduk.value),
                                    unit: penduduk.unit,
                                    label: penduduk.label,
                                    ket: penduduk.source,
                                },
                                luas && {
                                    id: 'l',
                                    nilai: formatNumber(
                                        luas.value,
                                        luas.decimals,
                                    ),
                                    unit: luas.unit,
                                    label: luas.label,
                                    ket: luas.source,
                                },
                                {
                                    id: 'k',
                                    nilai: formatNumber(profile.density),
                                    unit: 'jiwa/km²',
                                    label: 'Kepadatan penduduk',
                                    ket: 'Dihitung dari dua angka BPS di atas',
                                },
                            ]
                                .filter((x) => !!x)
                                .map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex flex-col gap-1.5 py-5"
                                    >
                                        <dd className="order-1 font-display text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-bold tracking-[-0.01em] text-navy tabular-nums">
                                            {item.nilai}{' '}
                                            <span className="text-[1.125rem] font-bold">
                                                {item.unit}
                                            </span>
                                        </dd>
                                        <dt className="order-2 text-[1.0625rem] font-semibold text-ink">
                                            {item.label}
                                        </dt>
                                        <dd className="mm-muted order-3 text-[0.8125rem] text-ink-muted">
                                            {item.ket}
                                        </dd>
                                    </div>
                                ))}
                        </dl>
                    </Reveal>
                    <Reveal delay={100} className="lg:col-span-8">
                        <h3
                            id="peta-title"
                            className="mb-4 font-display text-[1.25rem] font-bold text-navy"
                        >
                            Peta desa
                        </h3>
                        <VillageMap />
                    </Reveal>
                </Container>
            </section>

            {/* Susunan pemerintahan */}
            <section
                id="perangkat"
                aria-labelledby="struktur-title"
                className="scroll-mt-24 py-12 sm:py-16"
            >
                <Container>
                    <Reveal className="flex max-w-[40rem] flex-col gap-4">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            <h2 id="struktur-title" className={heading}>
                                {profile.structureTitle}
                            </h2>
                            {profil.perangkat.some((group) =>
                                group.roles.some((role) => !role.nama),
                            ) && <SampleBadge />}
                        </div>
                        <p className="mm-muted text-[1.0625rem] leading-[1.65] text-ink-muted">
                            {profile.structureNote}
                        </p>
                    </Reveal>

                    <BaganPemerintahan perangkat={profil.perangkat} />
                </Container>
            </section>

            {/* Sumber resmi */}
            <section aria-labelledby="sumber-title" className="py-10 sm:py-12">
                <Container>
                    <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-x-6">
                        <Reveal className="lg:col-span-7">
                            <h2
                                id="sumber-title"
                                className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.15] font-bold tracking-[-0.01em] text-navy"
                            >
                                Informasi resmi lainnya
                            </h2>
                            <p className="mm-muted mt-4 max-w-[34rem] text-[1.0625rem] leading-[1.65] text-ink-muted">
                                Bagian bertanda Data Contoh akan diganti isi
                                resmi setelah Pemerintah Desa mengisinya lewat
                                CMS. Rujukan resminya ada di situs desa.
                            </p>
                        </Reveal>
                        <Reveal
                            delay={100}
                            className="flex flex-wrap items-center gap-x-7 gap-y-4 lg:col-span-5 lg:justify-end"
                        >
                            {kontak.officialWebsite && (
                                <a
                                    href={kontak.officialWebsite}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={buttonClass('outline')}
                                >
                                    {kontak.officialWebsiteLabel}
                                    <ExternalLink
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    <span className="sr-only">
                                        (membuka tab baru)
                                    </span>
                                </a>
                            )}
                            <AppLink
                                href={pages.informasi}
                                className={textLinkClass()}
                            >
                                Lihat Informasi Desa →
                            </AppLink>
                        </Reveal>
                    </div>
                </Container>
            </section>
        </>
    );
}
