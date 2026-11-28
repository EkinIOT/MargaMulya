import { ArrowRight } from 'lucide-react';
import { pages, transparency } from '@/data/homepage';
import { BudgetSummaryCard, budgetGroups, rupiahRingkas, sum } from './budget';
import { CoastOrnament } from './ornaments';
import {
    AppLink,
    Container,
    SampleBadge,
    SectionHeading,
    textLinkClass,
} from './primitives';

/** Ringkasan APBDes di Beranda: tiga angka besar dan satu kalimat penjelas. */
export function TransparencyPreview() {
    const belanja = budgetGroups.find((g) => g.id === 'belanja')!;
    const rencana = sum(belanja.lines, 'anggaran');
    const realisasi = sum(belanja.lines, 'realisasi');

    return (
        <section
            aria-labelledby="transparansi-title"
            className="relative overflow-hidden border-t border-stone py-16 sm:py-20"
        >
            <CoastOrnament shape={3} />
            <Container className="relative grid gap-10 lg:grid-cols-12 lg:gap-x-14">
                <div className="flex flex-col gap-6 lg:col-span-4">
                    <SectionHeading
                        id="transparansi-title"
                        eyebrow="Transparansi"
                        title={`APBDes ${transparency.year}`}
                        badge={
                            transparency.isSample ? <SampleBadge /> : undefined
                        }
                    />
                    <p className="max-w-[30rem] text-[1.0625rem] leading-relaxed text-ink">
                        Dari rencana belanja {rupiahRingkas(rencana)}, sebesar{' '}
                        <strong className="text-navy">
                            {rupiahRingkas(realisasi)}
                        </strong>{' '}
                        sudah terealisasi per {transparency.asOf}.
                    </p>
                    <AppLink
                        href={pages.transparansi}
                        className={textLinkClass()}
                    >
                        Lihat rincian anggaran
                        <ArrowRight className="size-4" aria-hidden="true" />
                    </AppLink>
                </div>
                <div className="grid gap-8 sm:grid-cols-3 lg:col-span-8">
                    {budgetGroups.map((group) => (
                        <BudgetSummaryCard key={group.id} group={group} />
                    ))}
                </div>
            </Container>
        </section>
    );
}
