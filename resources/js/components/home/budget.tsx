import { transparency } from '@/data/homepage';
import type { BudgetGroup, BudgetLine } from '@/data/homepage';
import { cn } from '@/lib/utils';
import { formatRupiah } from './primitives';

export function sum(lines: BudgetLine[], key: 'anggaran' | 'realisasi') {
    return lines.reduce(
        (total, line) => total + (line.sign ?? 1) * line[key],
        0,
    );
}

export function percent(realisasi: number, anggaran: number) {
    return anggaran === 0 ? 0 : Math.round((realisasi / anggaran) * 1000) / 10;
}

const pct = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 });

/** Batang realisasi terhadap anggaran. Teks angka selalu ada di sampingnya. */
export function ProgressBar({
    value,
    className,
}: {
    value: number;
    className?: string;
}) {
    return (
        <div
            aria-hidden="true"
            className={cn(
                'h-2 overflow-hidden rounded-full bg-stone',
                className,
            )}
        >
            <div
                className="h-full rounded-full bg-forest"
                style={{ width: `${Math.min(value, 100)}%` }}
            />
        </div>
    );
}

/** Ringkasan satu kelompok APBDes: total anggaran, realisasi, persentase. */
export function BudgetSummaryCard({ group }: { group: BudgetGroup }) {
    const anggaran = sum(group.lines, 'anggaran');
    const realisasi = sum(group.lines, 'realisasi');
    const value = percent(realisasi, anggaran);
    // Pembiayaan berupa selisih, jadi persentase realisasinya tidak bermakna.
    const net = group.id === 'pembiayaan';

    return (
        <div className="flex h-full flex-col gap-4 rounded-lg border border-stone bg-white p-6">
            <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-display text-[1.25rem] font-bold text-forest">
                    {group.title}
                </h3>
                {!net && (
                    <span className="font-display text-[1.5rem] font-bold text-forest tabular-nums">
                        {pct.format(value)}%
                    </span>
                )}
            </div>
            {net ? (
                <p className="text-[0.8125rem] font-semibold text-moss">Neto</p>
            ) : (
                <ProgressBar value={value} />
            )}
            <dl className="grid grid-cols-2 gap-3 text-[0.875rem]">
                <div>
                    <dt className="mm-muted text-ink-muted">Anggaran</dt>
                    <dd className="font-semibold text-ink tabular-nums">
                        {formatRupiah(anggaran)}
                    </dd>
                </div>
                <div>
                    <dt className="mm-muted text-ink-muted">Realisasi</dt>
                    <dd className="font-semibold text-ink tabular-nums">
                        {formatRupiah(realisasi)}
                    </dd>
                </div>
            </dl>
            <p className="mm-muted text-[0.8125rem] text-ink-muted">
                {group.description}
            </p>
        </div>
    );
}

/** Rincian per baris: label, angka, dan batang persentase. */
export function BudgetDetail({ group }: { group: BudgetGroup }) {
    return (
        <section
            aria-labelledby={`apbdes-${group.id}`}
            className="rounded-lg border border-stone bg-white"
        >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone px-5 py-4 sm:px-6">
                <h2
                    id={`apbdes-${group.id}`}
                    className="font-display text-[1.25rem] font-bold text-forest"
                >
                    {group.title}
                </h2>
                <p className="mm-muted text-[0.875rem] text-ink-muted">
                    {group.description}
                </p>
            </div>
            <ul>
                {group.lines.map((line) => {
                    const value = percent(line.realisasi, line.anggaran);

                    return (
                        <li
                            key={line.label}
                            className="grid gap-2 border-b border-stone px-5 py-4 last:border-b-0 sm:grid-cols-12 sm:items-center sm:gap-4 sm:px-6"
                        >
                            <p className="font-medium text-ink sm:col-span-4">
                                {line.label}
                            </p>
                            <p className="text-[0.875rem] text-ink tabular-nums sm:col-span-4">
                                <span className="mm-muted text-ink-muted">
                                    {formatRupiah(line.realisasi)} dari{' '}
                                </span>
                                {formatRupiah(line.anggaran)}
                            </p>
                            <div className="flex items-center gap-3 sm:col-span-4">
                                <ProgressBar value={value} className="flex-1" />
                                <span className="w-14 text-right text-[0.875rem] font-semibold text-forest tabular-nums">
                                    {pct.format(value)}%
                                </span>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

export const budgetGroups = transparency.groups;
