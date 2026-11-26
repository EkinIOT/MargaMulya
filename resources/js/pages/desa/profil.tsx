import { Head } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import { useEffect } from 'react';
import { Photo, PhotoCredit } from '@/components/home/photo';
import {
    Contour,
    DotGrid,
    Mangrove,
    PlusMarks,
} from '@/components/home/ornaments';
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

type ProfilDesa = {
    sambutan: {
        naskah: string | null;
        nama: string | null;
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
        roles: { jabatan: string; nama: string | null }[];
    }[];
};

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
                className="relative scroll-mt-24 overflow-hidden pb-16 sm:pb-20"
            >
                <PlusMarks />
                <Container className="relative">
                    <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-x-10">
                        <Reveal as="figure" className="group lg:col-span-6">
                            <Photo
                                image={profile.image}
                                sizes="(min-width: 1024px) 50vw, 100vw"
                                zoom
                                className="aspect-[4/3] rounded-lg"
                            />
                            <figcaption className="mt-3">
                                <PhotoCredit image={profile.image} />
                            </figcaption>
                        </Reveal>

                        <Reveal className="lg:col-span-6">
                            <h2
                                id="sekilas-title"
                                className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.15] font-bold tracking-[-0.01em] text-navy"
                            >
                                Sekilas desa
                            </h2>
                            <dl className="mt-8 divide-y divide-stone border-y border-stone">
                                {facts.map((fact) => (
                                    <div
                                        key={fact.label}
                                        className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6"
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
                className="relative scroll-mt-24 overflow-hidden border-t border-sky py-16 sm:py-20"
            >
                <Container className="relative grid gap-10 lg:grid-cols-12 lg:gap-x-10">
                    <Reveal className="flex flex-col gap-4 lg:col-span-5">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            <h2 id="sambutan-title" className={heading}>
                                Sambutan Kepala Desa
                            </h2>
                            {profil.sambutan.dataContoh && <SampleBadge />}
                        </div>
                        {profil.sambutan.dataContoh && (
                            <p className="mm-muted text-[0.9375rem] text-ink-muted">
                                Contoh isi. Sambutan resmi diisi Pemerintah Desa
                                lewat CMS.
                            </p>
                        )}
                    </Reveal>
                    <Reveal delay={100} className="lg:col-span-7">
                        {profil.sambutan.naskah ? (
                            <figure className="border-l-2 border-navy pl-6 sm:pl-8">
                                <div className="flex flex-col gap-4 text-[1.0625rem] leading-[1.7] text-ink">
                                    {profil.sambutan.naskah
                                        .split(/\n{2,}/)
                                        .map((paragraf) => (
                                            <p key={paragraf}>{paragraf}</p>
                                        ))}
                                </div>
                                <figcaption className="mt-6">
                                    <p className="font-display text-[1.0625rem] font-bold text-navy">
                                        {profil.sambutan.nama ??
                                            'Kepala Desa Marga Mulya'}
                                    </p>
                                    {profil.sambutan.nama && (
                                        <p className="mm-muted text-[0.9375rem] text-ink-muted">
                                            Kepala Desa Marga Mulya
                                        </p>
                                    )}
                                </figcaption>
                            </figure>
                        ) : (
                            <p className="mm-muted text-[1.0625rem] text-ink-muted">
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
                className="relative scroll-mt-24 overflow-hidden border-y border-stone bg-wash py-16 sm:py-20"
            >
                <DotGrid />
                <PlusMarks />
                <Container className="relative grid gap-10 lg:grid-cols-12 lg:gap-x-10">
                    <Reveal className="flex flex-col gap-4 lg:col-span-5">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            <h2 id="visi-title" className={heading}>
                                Visi dan misi
                            </h2>
                            {profil.visiDataContoh && <SampleBadge />}
                        </div>
                        <p className="mm-muted text-[0.9375rem] text-ink-muted">
                            Contoh isi. Visi dan misi resmi diisi Pemerintah
                            Desa lewat CMS.
                        </p>
                    </Reveal>
                    <Reveal
                        delay={100}
                        className="flex flex-col gap-8 lg:col-span-7"
                    >
                        <div className="rounded-lg border border-stone bg-white p-6 sm:p-8">
                            <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                                Visi
                            </p>
                            <p className="mt-3 font-display text-[1.25rem] leading-snug font-semibold text-navy sm:text-[1.375rem]">
                                {profil.visi}
                            </p>
                        </div>
                        <div>
                            <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                                Misi
                            </p>
                            <ol className="mt-3 flex flex-col">
                                {profil.misi.map((mission, index) => (
                                    <li
                                        key={mission}
                                        className="flex gap-4 border-b border-stone py-3 text-[1.0625rem] text-ink last:border-b-0"
                                    >
                                        <span className="w-6 shrink-0 font-display font-bold text-steel tabular-nums">
                                            {index + 1}.
                                        </span>
                                        {mission}
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </Reveal>
                </Container>
            </section>

            {/* Sejarah */}
            <section
                id="sejarah"
                aria-labelledby="sejarah-title"
                className="relative scroll-mt-24 overflow-hidden py-16 sm:py-20"
            >
                <Contour
                    anchor="bottom"
                    className="right-auto left-0 h-44 w-[min(20rem,45%)] -scale-x-100"
                />
                <Container className="relative grid gap-10 lg:grid-cols-12 lg:gap-x-10">
                    <Reveal className="flex flex-col gap-4 lg:col-span-5">
                        <h2 id="sejarah-title" className={heading}>
                            Sejarah terbentuknya desa
                        </h2>
                        <div className="mm-muted flex flex-col gap-4 text-[1.0625rem] leading-[1.65] text-ink-muted">
                            {(profil.sejarahNaskah ?? history.pendingNote)
                                .split(/\n{2,}/)
                                .map((paragraf) => (
                                    <p key={paragraf}>{paragraf}</p>
                                ))}
                        </div>
                    </Reveal>
                    <Reveal delay={100} className="lg:col-span-7">
                        <ol className="relative flex flex-col gap-6 border-l-2 border-stone pl-6">
                            {profil.sejarahTimeline.map((entry) => (
                                <li
                                    key={`${entry.date}-${entry.title}`}
                                    className="relative"
                                >
                                    <span
                                        aria-hidden="true"
                                        className="absolute top-1.5 -left-[1.95rem] size-3 rounded-full border-2 border-white bg-navy"
                                    />
                                    <p className="text-[0.875rem] font-semibold text-steel">
                                        {entry.date}
                                    </p>
                                    <p className="mt-1 text-[1.0625rem] font-medium text-ink">
                                        {entry.title}
                                    </p>
                                    {entry.source && (
                                        <p className="mm-muted mt-1 text-[0.8125rem] text-ink-muted">
                                            Sumber: {entry.source}
                                        </p>
                                    )}
                                </li>
                            ))}
                        </ol>
                    </Reveal>
                </Container>
            </section>

            {/* Wilayah dan kependudukan */}
            <section
                id="wilayah"
                aria-labelledby="angka-title"
                className="relative scroll-mt-24 overflow-hidden border-y border-stone bg-wash py-16 sm:py-20 lg:py-24"
            >
                <Mangrove className="top-0 bottom-auto h-[18rem] w-[18rem] -scale-y-100 sm:h-[22rem] sm:w-[22rem]" />
                <Container className="relative">
                    <Reveal className="max-w-[40rem]">
                        <h2
                            id="angka-title"
                            className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.15] font-bold tracking-[-0.01em] text-navy"
                        >
                            Wilayah dan kependudukan
                        </h2>
                        <p className="mm-muted mt-4 text-[1.0625rem] leading-[1.65] text-ink-muted">
                            Angka berikut bersumber dari BPS Kabupaten
                            Tangerang. Rincian per kelompok umur, pekerjaan, dan
                            pendidikan ada di halaman Informasi Desa.
                        </p>
                    </Reveal>

                    <dl className="mt-12 grid divide-y divide-stone *:py-6 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:divide-sky sm:*:px-8 sm:*:py-0 sm:*:first:pl-0 sm:*:last:pr-0">
                        {penduduk && (
                            <Reveal className="flex flex-col gap-2">
                                <dd className="order-1 font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-none font-bold tracking-[-0.01em] text-navy tabular-nums">
                                    {formatNumber(penduduk.value)}{' '}
                                    <span className="text-[1.25rem] font-bold">
                                        {penduduk.unit}
                                    </span>
                                </dd>
                                <dt className="order-2 text-[1.0625rem] font-semibold text-ink">
                                    {penduduk.label}
                                </dt>
                                <dd className="mm-muted order-3 text-[0.8125rem] text-ink-muted">
                                    {penduduk.source}
                                </dd>
                            </Reveal>
                        )}
                        {luas && (
                            <Reveal delay={90} className="flex flex-col gap-2">
                                <dd className="order-1 font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-none font-bold tracking-[-0.01em] text-navy tabular-nums">
                                    {formatNumber(luas.value, luas.decimals)}{' '}
                                    <span className="text-[1.25rem] font-bold">
                                        {luas.unit}
                                    </span>
                                </dd>
                                <dt className="order-2 text-[1.0625rem] font-semibold text-ink">
                                    {luas.label}
                                </dt>
                                <dd className="mm-muted order-3 text-[0.8125rem] text-ink-muted">
                                    {luas.source}
                                </dd>
                            </Reveal>
                        )}
                        <Reveal delay={180} className="flex flex-col gap-2">
                            <dd className="order-1 font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-none font-bold tracking-[-0.01em] text-navy tabular-nums">
                                {formatNumber(profile.density)}{' '}
                                <span className="text-[1.25rem] font-bold">
                                    jiwa/km²
                                </span>
                            </dd>
                            <dt className="order-2 text-[1.0625rem] font-semibold text-ink">
                                Kepadatan penduduk
                            </dt>
                            <dd className="mm-muted order-3 text-[0.8125rem] text-ink-muted">
                                Dihitung dari dua angka BPS di samping
                            </dd>
                        </Reveal>
                    </dl>
                </Container>
            </section>

            {/* Peta desa */}
            <section
                id="peta"
                aria-labelledby="peta-title"
                className="relative scroll-mt-24 overflow-hidden py-16 sm:py-20"
            >
                <PlusMarks />
                <Container className="relative flex flex-col gap-6">
                    <Reveal className="max-w-[40rem]">
                        <h2 id="peta-title" className={heading}>
                            Peta desa
                        </h2>
                        <p className="mm-muted mt-3 text-[1.0625rem] leading-[1.65] text-ink-muted">
                            Wilayah Desa Marga Mulya di pesisir utara Kecamatan
                            Mauk. Luas wilayah 6,14 km² (BPS).
                        </p>
                    </Reveal>
                    <VillageMap />
                </Container>
            </section>

            {/* Susunan pemerintahan */}
            <section
                id="perangkat"
                aria-labelledby="struktur-title"
                className="scroll-mt-24 border-y border-stone bg-wash py-16 sm:py-20 lg:py-24"
            >
                <Container>
                    <Reveal className="flex max-w-[40rem] flex-col gap-4">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            <h2
                                id="struktur-title"
                                className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.15] font-bold tracking-[-0.01em] text-navy"
                            >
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

                    <ul className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
                        {profil.perangkat.map((group, index) => (
                            <Reveal
                                as="li"
                                key={group.id}
                                delay={index * 80}
                                className="border-t-2 border-navy pt-5"
                            >
                                <h3 className="font-display text-[1.125rem] font-bold text-navy">
                                    {group.title}
                                </h3>
                                <ul className="mt-4 flex flex-col">
                                    {group.roles.map((role) => (
                                        <li
                                            key={role.jabatan}
                                            className="border-b border-stone py-3"
                                        >
                                            <p className="text-[1rem] font-semibold text-ink">
                                                {role.jabatan}
                                            </p>
                                            <p className="mm-muted text-[0.875rem] text-ink-muted">
                                                {role.nama ?? 'Nama menyusul'}
                                            </p>
                                        </li>
                                    ))}
                                </ul>
                            </Reveal>
                        ))}
                    </ul>
                </Container>
            </section>

            {/* Sumber resmi */}
            <section aria-labelledby="sumber-title" className="py-14 sm:py-16">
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
