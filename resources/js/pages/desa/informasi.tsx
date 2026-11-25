import { Head, Link, usePage } from '@inertiajs/react';
import { AgendaList } from '@/components/home/agenda-list';
import { AnnouncementList } from '@/components/home/announcement-list';
import { NewsArchive } from '@/components/home/news-archive';
import {
    Container,
    PageHeader,
    SampleBadge,
} from '@/components/home/primitives';
import { VillageDataPreview } from '@/components/home/village-data-preview';
import { VillageStatistics } from '@/components/home/village-statistics';
import { informasiHref, informasiIntro, informasiTabs } from '@/data/homepage';
import type { InformasiTab } from '@/data/homepage';
import { cn } from '@/lib/utils';

function useTab(): InformasiTab {
    const { url } = usePage();
    const query = url.split('#')[0].split('?')[1] ?? '';
    const value = new URLSearchParams(query).get('tab');

    return informasiTabs.some((tab) => tab.id === value)
        ? (value as InformasiTab)
        : 'berita';
}

export default function Informasi() {
    const tab = useTab();
    const current = informasiTabs.find((item) => item.id === tab)!;

    return (
        <>
            <Head title={`${current.label} · Informasi Desa`}>
                <meta name="description" content={informasiIntro.description} />
            </Head>

            <PageHeader
                eyebrow={informasiIntro.eyebrow}
                title={informasiIntro.title}
                description={informasiIntro.description}
            />

            <Container className="mb-10">
                <nav
                    aria-label="Bagian Informasi Desa"
                    className="overflow-x-auto border-b border-stone"
                >
                    <ul className="flex min-w-max gap-7 sm:gap-9">
                        {informasiTabs.map((item) => {
                            const selected = item.id === tab;

                            return (
                                <li key={item.id}>
                                    <Link
                                        href={informasiHref(item.id)}
                                        preserveScroll
                                        preserveState
                                        aria-current={
                                            selected ? 'page' : undefined
                                        }
                                        className={cn(
                                            '-mb-px inline-flex min-h-12 items-center border-b-2 text-[1rem] no-underline transition-colors duration-200',
                                            selected
                                                ? 'border-forest font-semibold text-forest'
                                                : 'border-transparent text-ink-muted hover:border-sprout hover:text-forest',
                                        )}
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                {(tab === 'pengumuman' || tab === 'agenda') && (
                    <p className="mm-muted mt-6 flex max-w-[52rem] flex-wrap items-center gap-3 text-[0.9375rem] text-ink-muted">
                        <SampleBadge />
                        {informasiIntro.sampleNote}
                    </p>
                )}
                {tab === 'data' && (
                    <p className="mm-muted mt-6 flex max-w-[52rem] flex-wrap items-center gap-3 text-[0.9375rem] text-ink-muted">
                        <SampleBadge>Grafik: Data Contoh</SampleBadge>
                        Angka di atas sudah terverifikasi. Grafik memakai Data
                        Contoh sampai Pemerintah Desa menyerahkan data resmi.
                    </p>
                )}
            </Container>

            {tab === 'berita' && <NewsArchive />}
            {tab === 'pengumuman' && <AnnouncementList />}
            {tab === 'agenda' && <AgendaList />}
            {tab === 'data' && (
                <>
                    <VillageStatistics />
                    <VillageDataPreview page />
                </>
            )}
        </>
    );
}
