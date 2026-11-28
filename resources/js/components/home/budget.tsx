import { CircleAlert, CircleCheck, Clock } from 'lucide-react';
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

export type BudgetStatus = 'rendah' | 'sedang' | 'baik';

export function statusOf(value: number): BudgetStatus {
    const { rendah, baik } = transparency.statusScale;

    if (value < rendah) {
        return 'rendah';
    }

    return value < baik ? 'sedang' : 'baik';
}

/** Warna batang, warna teks lencana, dan ikon. Teks selalu menyertai warna. */
const statusStyle = {
    rendah: {
        label: 'Rendah',
        bar: 'bg-status-red',
        badge: 'bg-status-red-soft text-status-red',
        Icon: CircleAlert,
    },
    sedang: {
        label: 'Sedang',
        bar: 'bg-status-amber',
        badge: 'bg-status-amber-soft text-status-amber-ink',
        Icon: Clock,
    },
    baik: {
        label: 'Baik',
        bar: 'bg-status-green',
        badge: 'bg-status-green-soft text-status-green-ink',
        Icon: CircleCheck,
    },
} as const;

export function StatusBadge({ value }: { value: number }) {
    const { label, badge, Icon } = statusStyle[statusOf(value)];

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-[0.75rem] font-semibold',
                badge,
            )}
        >
            <Icon className="size-3.5" aria-hidden="true" />
            {label}
        </span>
    );
}

/** Keterangan warna. Batasnya dibaca dari data, bukan ditulis ulang. */
export function StatusLegend() {
    const { rendah, baik } = transparency.statusScale;
    const items: { status: BudgetStatus; range: string }[] = [
        { status: 'rendah', range: `di bawah ${rendah}%` },
        { status: 'sedang', range: `${rendah}% sampai di bawah ${baik}%` },
        { status: 'baik', range: `${baik}% ke atas` },
    ];

    return (
        <div className="rounded-lg border border-stone bg-white p-5">
            <p className="text-[0.9375rem] font-semibold text-navy">
                Cara membaca warna
            </p>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                {items.map(({ status, range }) => (
                    <li
                        key={status}
                        className="flex items-center gap-2 text-[0.875rem] text-ink"
                    >
                        <StatusBadge
                            value={
                                status === 'rendah'
                                    ? 0
                                    : status === 'sedang'
                                      ? rendah
                                      : baik
                            }
                        />
                        <span className="tabular-nums">{range}</span>
                    </li>
                ))}
            </ul>
            <p className="mm-muted mt-3 max-w-[52rem] text-[0.8125rem] leading-relaxed text-ink-muted">
                Warna menunjukkan seberapa jauh anggaran sudah terealisasi
                (pendapatan yang sudah diterima, belanja yang sudah
                dibelanjakan). Warna tidak menilai mutu penggunaannya.
                Pembiayaan tidak diberi warna karena berupa selisih.
            </p>
        </div>
    );
}

/** Batang realisasi terhadap anggaran. Teks angka selalu ada di sampingnya. */
export function ProgressBar({
    value,
    className,
    colored = true,
}: {
    value: number;
    className?: string;
    colored?: boolean;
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
                className={cn(
                    'h-full rounded-full',
                    colored ? statusStyle[statusOf(value)].bar : 'bg-navy',
                )}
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
                <h3 className="font-display text-[1.25rem] font-bold text-navy">
                    {group.title}
                </h3>
                {!net && (
                    <span className="font-display text-[1.5rem] font-bold text-navy tabular-nums">
                        {pct.format(value)}%
                    </span>
                )}
            </div>
            {net ? (
                <p className="text-[0.8125rem] font-semibold text-steel">
                    Neto
                </p>
            ) : (
                <div className="flex items-center gap-3">
                    <ProgressBar value={value} className="flex-1" />
                    <StatusBadge value={value} />
                </div>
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
    const net = group.id === 'pembiayaan';

    return (
        <section
            aria-labelledby={`apbdes-${group.id}`}
            className="rounded-lg border border-stone bg-white"
        >
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-stone px-5 py-4 sm:px-6">
                <h2
                    id={`apbdes-${group.id}`}
                    className="font-display text-[1.25rem] font-bold text-navy"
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
                                <ProgressBar
                                    value={value}
                                    colored={!net}
                                    className="flex-1"
                                />
                                <span className="w-14 text-right text-[0.875rem] font-semibold text-navy tabular-nums">
                                    {pct.format(value)}%
                                </span>
                                {!net && <StatusBadge value={value} />}
                            </div>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}

export const budgetGroups = transparency.groups;
