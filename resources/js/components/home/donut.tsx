import { cn } from '@/lib/utils';
import { formatNumber } from './primitives';

/** Dari tua ke muda. Setiap irisan berlabel di legenda, jadi warna tidak menjadi satu-satunya penanda. */
export const WARNA_DONAT = [
    '#193b50',
    '#3f6a82',
    '#5b8aa3',
    '#9db8c7',
    '#c8b89e',
    '#e0d6c4',
];

export type IrisanDonat = { label: string; value: number };

const KELILING = 2 * Math.PI * 44;

/** Donat SVG dengan angka di tengah dan legenda di sampingnya. */
export function DonutChart({
    rows,
    tengah,
    tengahKet,
    ariaLabel,
    formatNilai,
    className,
}: {
    rows: IrisanDonat[];
    tengah: string;
    tengahKet: string;
    ariaLabel: string;
    formatNilai: (value: number) => string;
    className?: string;
}) {
    const total = rows.reduce((jumlah, r) => jumlah + r.value, 0);
    const celah = rows.filter((r) => r.value > 0).length > 1 ? 2.5 : 0;
    let mulai = 0;
    const irisan = rows.map((row, i) => {
        const panjang = total > 0 ? (row.value / total) * KELILING : 0;
        const hasil = {
            row,
            warna: WARNA_DONAT[i % WARNA_DONAT.length],
            panjang: Math.max(panjang - celah, 0),
            geser: -mulai,
            bagian: total > 0 ? (row.value / total) * 100 : 0,
        };
        mulai += panjang;

        return hasil;
    });

    return (
        <div
            className={cn(
                'flex flex-wrap items-center gap-x-8 gap-y-6',
                className,
            )}
        >
            <div className="relative size-44 shrink-0 sm:size-48">
                <svg
                    viewBox="0 0 120 120"
                    className="size-full -rotate-90"
                    role="img"
                    aria-label={ariaLabel}
                >
                    <circle
                        cx="60"
                        cy="60"
                        r="44"
                        fill="none"
                        stroke="#e9eff2"
                        strokeWidth="18"
                    />
                    {irisan.map(({ row, warna, panjang, geser, bagian }) => (
                        <circle
                            key={row.label}
                            cx="60"
                            cy="60"
                            r="44"
                            fill="none"
                            stroke={warna}
                            strokeWidth="18"
                            strokeDasharray={`${panjang} ${KELILING}`}
                            strokeDashoffset={geser}
                        >
                            <title>{`${row.label}: ${formatNilai(row.value)} (${formatNumber(bagian, 1)}%)`}</title>
                        </circle>
                    ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                    <span className="font-display text-[1.25rem] leading-tight font-bold text-navy tabular-nums">
                        {tengah}
                    </span>
                    <span className="mm-muted mt-1 text-[0.8125rem] leading-tight text-ink-muted">
                        {tengahKet}
                    </span>
                </div>
            </div>
            <ul className="grid min-w-[14rem] flex-1 gap-3">
                {irisan.map(({ row, warna, bagian }) => (
                    <li key={row.label} className="flex items-start gap-3">
                        <span
                            className="mt-1.5 size-3.5 shrink-0 rounded-[3px]"
                            style={{ backgroundColor: warna }}
                            aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1 text-[0.9375rem] leading-snug text-ink">
                            {row.label}
                        </span>
                        <span className="text-right text-[0.9375rem] leading-snug whitespace-nowrap text-navy tabular-nums">
                            <strong>{formatNumber(bagian, 1)}%</strong>
                            <span className="mm-muted block text-[0.8125rem] text-ink-muted">
                                {formatNilai(row.value)}
                            </span>
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
