import { ArrowRight } from 'lucide-react';
import { pages, transparency } from '@/data/homepage';
import { BudgetSummaryCard, budgetGroups } from './budget';
import { SectionOrnament } from './ornaments';
import {
    AppLink,
    Container,
    SampleBadge,
    SectionHeading,
    textLinkClass,
} from './primitives';

/** Ringkasan APBDes di Beranda. */
export function TransparencyPreview() {
    return (
        <section
            aria-labelledby="transparansi-title"
            className="relative overflow-hidden border-t border-stone py-16 sm:py-20"
        >
            <SectionOrnament variant="kontur" corner="bottom-left" />
            <Container className="relative">
                <SectionHeading
                    id="transparansi-title"
                    eyebrow="Transparansi"
                    title={`APBDes ${transparency.year}`}
                    description={`Anggaran dan realisasi per ${transparency.asOf}.`}
                    badge={transparency.isSample ? <SampleBadge /> : undefined}
                />
                <div className="mt-8 grid gap-4 md:grid-cols-3">
                    {budgetGroups.map((group) => (
                        <BudgetSummaryCard key={group.id} group={group} />
                    ))}
                </div>
                <AppLink
                    href={pages.transparansi}
                    className={textLinkClass('mt-8')}
                >
                    Lihat rincian anggaran
                    <ArrowRight className="size-4" aria-hidden="true" />
                </AppLink>
            </Container>
        </section>
    );
}
