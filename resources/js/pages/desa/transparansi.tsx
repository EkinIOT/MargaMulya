import { Head } from '@inertiajs/react';
import {
    BudgetDetail,
    BudgetSummaryCard,
    StatusLegend,
} from '@/components/home/budget';
import { KegiatanSection } from '@/components/home/kegiatan';
import type { KegiatanDesa } from '@/components/home/kegiatan';
import { ArusTengah, CoastOrnament } from '@/components/home/ornaments';
import {
    Container,
    PageHeader,
    SampleBadge,
} from '@/components/home/primitives';
import { transparency } from '@/data/homepage';
import type { Apbdes } from '@/data/homepage';

export default function Transparansi({
    kegiatan,
    apbdes,
}: {
    kegiatan: KegiatanDesa[];
    apbdes: Apbdes;
}) {
    return (
        <>
            <Head title="Transparansi APBDes">
                <meta name="description" content={transparency.description} />
            </Head>

            <PageHeader
                ornament={4}
                eyebrow={transparency.eyebrow}
                title={transparency.title}
                description={transparency.description}
                badge={apbdes.isSample ? <SampleBadge /> : undefined}
            />

            <section
                aria-label="Ringkasan APBDes"
                className="relative overflow-hidden pb-10"
            >
                <CoastOrnament shape={1} corner="bottom-left" size="lg" />
                <ArusTengah variant={3} />
                <Container className="relative flex flex-col gap-6">
                    <p className="text-[0.9375rem] text-ink">
                        Tahun anggaran {apbdes.year} · posisi per {apbdes.asOf}
                        {apbdes.isSample &&
                            ' · angka contoh untuk memperlihatkan cara kerja CMS, bukan APBDes Desa Marga Mulya'}
                    </p>
                    <div className="grid gap-4 md:grid-cols-3">
                        {apbdes.groups.map((group) => (
                            <BudgetSummaryCard key={group.id} group={group} />
                        ))}
                    </div>
                    <StatusLegend />
                </Container>
            </section>

            <section aria-label="Rincian APBDes" className="py-10 sm:py-14">
                <Container className="flex flex-col gap-6">
                    {apbdes.groups.map((group) => (
                        <BudgetDetail key={group.id} group={group} />
                    ))}
                    <p className="mm-muted max-w-[52rem] text-[0.875rem] leading-relaxed text-ink-muted">
                        {transparency.legalNote} Ada pertanyaan tentang
                        anggaran? Sampaikan lewat halaman Kontak.
                    </p>
                </Container>
            </section>

            <KegiatanSection kegiatan={kegiatan} />
        </>
    );
}
