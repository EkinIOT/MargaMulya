import { Download, Table2 } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import {
    Bar,
    BarChart,
    Cell,
    LabelList,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import { villageDataIntro, villageDatasets } from '@/data/homepage';
import type { VillageDataset } from '@/data/homepage';
import { cn } from '@/lib/utils';
import {
    AppLink,
    Container,
    Eyebrow,
    formatNumber,
    Reveal,
    SampleBadge,
    textLinkClass,
} from './primitives';
import { Compass } from './ornaments';

const COLOR_MAX = '#193B50';
const COLOR_REST = '#8FA9B9';
const COLOR_INK = '#232D35';
const COLOR_MUTED = '#566570';

function toCsv(dataset: VillageDataset) {
    const rows = [['Kategori', `Jumlah (${dataset.unit})`, 'Keterangan']];
    dataset.points.forEach((point) =>
        rows.push([point.label, String(point.value), 'Data Contoh']),
    );

    return rows
        .map((row) =>
            row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','),
        )
        .join('\n');
}

function downloadCsv(dataset: VillageDataset) {
    const blob = new Blob([`﻿${toCsv(dataset)}`], {
        type: 'text/csv;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `data-contoh-${dataset.id}-marga-mulya.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

type ChartTooltipProps = {
    active?: boolean;
    payload?: ReadonlyArray<{ payload?: unknown }>;
    unit: string;
    total: number;
};

function ChartTooltip({ active, payload, unit, total }: ChartTooltipProps) {
    if (!active || !payload?.length) {
        return null;
    }

    const point = payload[0].payload as { label: string; value: number };
    const share = total > 0 ? (point.value / total) * 100 : 0;

    return (
        <div className="rounded-md border border-stone bg-white px-3.5 py-2.5 text-[0.8125rem] shadow-[0_4px_16px_rgba(35,45,53,0.12)]">
            <p className="font-semibold text-ink">{point.label}</p>
            <p className="mt-0.5 text-ink">
                <span className="font-display text-[1rem] font-bold text-navy">
                    {formatNumber(point.value)}
                </span>{' '}
                {unit}
            </p>
            <p className="text-ink-soft">
                {formatNumber(share, 1)}% dari total
            </p>
        </div>
    );
}

export function VillageDataPreview({ page = false }: { page?: boolean }) {
    const [activeId, setActiveId] = useState(villageDatasets[0].id);
    const [showTable, setShowTable] = useState(false);
    const baseId = useId();

    const dataset =
        villageDatasets.find((item) => item.id === activeId) ??
        villageDatasets[0];
    const total = useMemo(
        () => dataset.points.reduce((sum, point) => sum + point.value, 0),
        [dataset],
    );
    // Lebar sumbu label menyesuaikan label terpanjang, supaya grafik tidak sempit di layar kecil.
    const labelWidth = useMemo(
        () =>
            Math.min(
                140,
                Math.max(
                    44,
                    Math.max(
                        ...dataset.points.map((point) => point.label.length),
                    ) *
                        7 +
                        14,
                ),
            ),
        [dataset],
    );

    const onTabKeyDown = (
        event: React.KeyboardEvent<HTMLButtonElement>,
        index: number,
    ) => {
        const keys: Record<string, number> = {
            ArrowRight: (index + 1) % villageDatasets.length,
            ArrowLeft:
                (index - 1 + villageDatasets.length) % villageDatasets.length,
            Home: 0,
            End: villageDatasets.length - 1,
        };

        if (event.key in keys) {
            event.preventDefault();
            const next = villageDatasets[keys[event.key]];
            setActiveId(next.id);
            document.getElementById(`${baseId}-tab-${next.id}`)?.focus();
        }
    };

    return (
        <section
            id="data"
            aria-labelledby={page ? undefined : 'data-title'}
            aria-label={page ? 'Grafik data desa' : undefined}
            className="relative overflow-hidden bg-pale py-16 sm:py-20 lg:py-24"
        >
            <Compass className="-top-24 -right-24 sm:-top-20 sm:-right-20" />
            <Container className="relative">
                <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-6">
                    <Reveal className="flex flex-col gap-5 lg:col-span-4">
                        {!page && (
                            <>
                                <Eyebrow>{villageDataIntro.eyebrow}</Eyebrow>
                                <h2
                                    id="data-title"
                                    className="font-display text-[clamp(1.625rem,2.8vw,2rem)] leading-[1.12] font-bold tracking-[-0.01em] text-navy"
                                >
                                    {villageDataIntro.title}
                                </h2>
                            </>
                        )}
                        <p
                            className="text-[1.0625rem] leading-[1.65] text-ink sm:text-[1.125rem]"
                            aria-live="polite"
                        >
                            {dataset.insight}
                        </p>
                        <p className="mm-muted text-[0.8125rem] leading-snug text-ink-muted">
                            {villageDataIntro.source}
                        </p>
                        <div className={page ? 'hidden' : 'pt-2'}>
                            <AppLink
                                href={villageDataIntro.link.href}
                                className={textLinkClass()}
                            >
                                {villageDataIntro.link.label} →
                            </AppLink>
                        </div>
                    </Reveal>

                    <Reveal
                        as="figure"
                        delay={120}
                        className="rounded-lg bg-cream p-6 sm:p-10 lg:col-span-7 lg:col-start-6"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div
                                role="tablist"
                                aria-label="Topik data"
                                className="flex flex-wrap gap-2"
                            >
                                {villageDatasets.map((item, index) => {
                                    const selected = item.id === dataset.id;

                                    return (
                                        <button
                                            key={item.id}
                                            id={`${baseId}-tab-${item.id}`}
                                            type="button"
                                            role="tab"
                                            aria-selected={selected}
                                            aria-controls={`${baseId}-panel`}
                                            tabIndex={selected ? 0 : -1}
                                            onClick={() => setActiveId(item.id)}
                                            onKeyDown={(event) =>
                                                onTabKeyDown(event, index)
                                            }
                                            className={cn(
                                                'min-h-11 rounded-lg border-[1.5px] px-4 text-[0.9375rem] transition-colors duration-200 sm:px-5',
                                                selected
                                                    ? 'border-navy bg-navy font-semibold text-white'
                                                    : 'border-stone font-medium text-ink hover:border-navy',
                                            )}
                                        >
                                            {item.tab}
                                        </button>
                                    );
                                })}
                            </div>
                            {dataset.isSample && <SampleBadge />}
                        </div>

                        <div
                            id={`${baseId}-panel`}
                            role="tabpanel"
                            aria-labelledby={`${baseId}-tab-${dataset.id}`}
                            className="mt-8"
                        >
                            <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
                                <span className="font-display text-[1.125rem] font-semibold text-ink">
                                    {dataset.title}
                                </span>
                                <span className="mm-muted text-[0.8125rem] text-ink-muted">
                                    Total {formatNumber(total)} {dataset.unit}
                                </span>
                            </figcaption>

                            <div
                                className="mt-4 h-[19rem] sm:h-[21rem]"
                                aria-hidden="true"
                            >
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart
                                        data={dataset.points}
                                        layout="vertical"
                                        margin={{
                                            top: 4,
                                            right: 56,
                                            bottom: 4,
                                            left: 0,
                                        }}
                                        barCategoryGap={10}
                                        accessibilityLayer={false}
                                    >
                                        <XAxis
                                            type="number"
                                            domain={[
                                                0,
                                                (dataMax: number) =>
                                                    Math.ceil(dataMax / 500) *
                                                    500,
                                            ]}
                                            tickFormatter={(value: number) =>
                                                formatNumber(value)
                                            }
                                            tick={{
                                                fill: COLOR_MUTED,
                                                fontSize: 12,
                                            }}
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <YAxis
                                            type="category"
                                            dataKey="label"
                                            width={labelWidth}
                                            tick={{
                                                fill: COLOR_INK,
                                                fontSize: 13,
                                            }}
                                            axisLine={{
                                                stroke: COLOR_INK,
                                                strokeWidth: 1,
                                            }}
                                            tickLine={false}
                                        />
                                        <Tooltip
                                            cursor={{
                                                fill: 'rgba(25,59,80,0.06)',
                                            }}
                                            content={(props) => (
                                                <ChartTooltip
                                                    active={props.active}
                                                    payload={props.payload}
                                                    unit={dataset.unit}
                                                    total={total}
                                                />
                                            )}
                                            isAnimationActive={false}
                                        />
                                        <Bar
                                            dataKey="value"
                                            radius={[0, 4, 4, 0]}
                                            maxBarSize={34}
                                            animationDuration={700}
                                        >
                                            {dataset.points.map((point) => (
                                                <Cell
                                                    key={point.label}
                                                    fill={
                                                        dataset.highlight.includes(
                                                            point.label,
                                                        )
                                                            ? COLOR_MAX
                                                            : COLOR_REST
                                                    }
                                                />
                                            ))}
                                            <LabelList
                                                dataKey="value"
                                                position="right"
                                                formatter={(value) =>
                                                    formatNumber(Number(value))
                                                }
                                                style={{
                                                    fill: COLOR_INK,
                                                    fontSize: 12,
                                                    fontWeight: 600,
                                                }}
                                            />
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>

                            {/* Tabel: selalu tersedia untuk pembaca layar, bisa ditampilkan untuk semua */}
                            <table
                                className={cn(
                                    'mt-6 w-full text-left text-[0.9375rem]',
                                    !showTable && 'sr-only',
                                )}
                            >
                                <caption className="sr-only">
                                    {dataset.title},{' '}
                                    {dataset.isSample ? 'data contoh' : ''}
                                </caption>
                                <thead>
                                    <tr className="border-b border-navy">
                                        <th
                                            scope="col"
                                            className="py-2 font-semibold text-ink"
                                        >
                                            Kategori
                                        </th>
                                        <th
                                            scope="col"
                                            className="py-2 text-right font-semibold text-ink"
                                        >
                                            Jumlah ({dataset.unit})
                                        </th>
                                        <th
                                            scope="col"
                                            className="py-2 text-right font-semibold text-ink"
                                        >
                                            Persentase
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {dataset.points.map((point) => (
                                        <tr
                                            key={point.label}
                                            className="border-b border-stone"
                                        >
                                            <th
                                                scope="row"
                                                className="py-2 font-normal text-ink"
                                            >
                                                {point.label}
                                            </th>
                                            <td className="py-2 text-right text-ink tabular-nums">
                                                {formatNumber(point.value)}
                                            </td>
                                            <td className="mm-muted py-2 text-right text-ink-muted tabular-nums">
                                                {formatNumber(
                                                    (point.value / total) * 100,
                                                    1,
                                                )}
                                                %
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-stone pt-4">
                            <p className="mm-muted flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.8125rem] text-ink-muted">
                                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                                    <span
                                        aria-hidden="true"
                                        className="inline-block size-2.5 rounded-[2px] bg-navy"
                                    />
                                    dibahas di kalimat samping
                                </span>
                                <span>
                                    Data ilustrasi, bukan data resmi desa.
                                </span>
                            </p>
                            <div className="flex flex-wrap gap-x-5">
                                <button
                                    type="button"
                                    aria-pressed={showTable}
                                    onClick={() =>
                                        setShowTable((value) => !value)
                                    }
                                    className="inline-flex min-h-11 items-center gap-2 text-[0.875rem] font-semibold text-navy underline-offset-[5px] hover:underline"
                                >
                                    <Table2
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    {showTable
                                        ? 'Sembunyikan tabel'
                                        : 'Lihat sebagai tabel'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => downloadCsv(dataset)}
                                    className="inline-flex min-h-11 items-center gap-2 text-[0.875rem] font-semibold text-navy underline-offset-[5px] hover:underline"
                                >
                                    <Download
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    Unduh CSV
                                </button>
                            </div>
                        </div>
                    </Reveal>
                </div>
            </Container>
        </section>
    );
}
