import { useState } from 'react';
import { transparency } from '@/data/homepage';
import type { BudgetGroup, BudgetLine } from '@/data/homepage';
import { cn } from '@/lib/utils';
import { DonutChart } from './donut';
import { CoastOrnament } from './ornaments';
import { Container, CountUp, formatNumber, Reveal } from './primitives';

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

/** Rp2,35 miliar, Rp465 juta. Angka penuh tetap tersedia di rincian. */
export function rupiahRingkas(value: number) {
    const mutlak = Math.abs(value);
    const tanda = value < 0 ? '-' : '';

    if (mutlak >= 1_000_000_000) {
        return `${tanda}Rp${formatNumber(mutlak / 1_000_000_000, 2)} miliar`;
    }

    if (mutlak >= 1_000_000) {
        return `${tanda}Rp${formatNumber(mutlak / 1_000_000, mutlak % 1_000_000 === 0 ? 0 : 1)} juta`;
    }

    return `${tanda}Rp${formatNumber(mutlak)}`;
}

function rupiahPenuh(value: number) {
    return `${value < 0 ? '-' : ''}Rp${formatNumber(Math.abs(value))}`;
}

export const budgetGroups = transparency.groups;

const kelompok = (id: BudgetGroup['id']) =>
    budgetGroups.find((g) => g.id === id)!;

/**
 * Batang realisasi terhadap anggaran. Warnanya netral: persentase tinggi
 * bukan otomatis baik, dan persentase rendah bukan otomatis buruk.
 */
export function ProgressBar({
    value,
    className,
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
                className="h-full rounded-full bg-navy"
                style={{ width: `${Math.min(value, 100)}%` }}
            />
        </div>
    );
}

/** Ringkasan satu kelompok APBDes, dipakai di Beranda. */
export function BudgetSummaryCard({ group }: { group: BudgetGroup }) {
    const anggaran = sum(group.lines, 'anggaran');
    const realisasi = sum(group.lines, 'realisasi');
    const value = percent(realisasi, anggaran);
    const net = group.id === 'pembiayaan';

    return (
        <div className="flex h-full flex-col gap-3 border-t-2 border-navy pt-5">
            <h3 className="font-display text-[1.125rem] font-bold text-navy">
                {group.title}
            </h3>
            <p className="font-display text-[clamp(1.5rem,2.4vw,2rem)] leading-none font-bold text-navy tabular-nums">
                {rupiahRingkas(realisasi)}
            </p>
            <p className="mm-muted text-[0.9375rem] text-ink-muted">
                {net ? 'neto, dari rencana ' : 'terealisasi, dari rencana '}
                {rupiahRingkas(anggaran)}
            </p>
            {!net && (
                <div className="flex items-center gap-3">
                    <ProgressBar value={value} className="flex-1" />
                    <span className="text-[0.875rem] font-semibold text-navy tabular-nums">
                        {pct.format(value)}%
                    </span>
                </div>
            )}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Halaman Transparansi                                                */
/* ------------------------------------------------------------------ */

function KeteranganRingkas({
    pendapatan,
    belanja,
    pembiayaan,
}: {
    pendapatan: number;
    belanja: number;
    pembiayaan: number;
}) {
    const selisih = pendapatan - belanja;
    const seimbang = selisih + pembiayaan;

    return (
        <p className="max-w-[34rem] text-[1.0625rem] leading-relaxed text-sky">
            Tahun ini desa merencanakan menerima{' '}
            <strong className="text-white">{rupiahRingkas(pendapatan)}</strong>{' '}
            dan membelanjakan{' '}
            <strong className="text-white">{rupiahRingkas(belanja)}</strong>.{' '}
            {selisih < 0
                ? `Belanja direncanakan lebih besar ${rupiahRingkas(-selisih)} dari pendapatan, `
                : selisih > 0
                  ? `Pendapatan direncanakan lebih besar ${rupiahRingkas(selisih)} dari belanja, `
                  : 'Pendapatan dan belanja direncanakan sama besar, '}
            dan pembiayaan neto sebesar {rupiahRingkas(pembiayaan)}{' '}
            {seimbang === 0
                ? 'membuat rencana ini seimbang.'
                : 'dihitung bersama selisih itu.'}
        </p>
    );
}

/** Ringkasan eksekutif: angka besar per kelompok, dengan penjelasan satu paragraf. */
export function RingkasanEksekutif() {
    const pendapatan = kelompok('pendapatan');
    const belanja = kelompok('belanja');
    const pembiayaan = kelompok('pembiayaan');
    const rencanaPendapatan = sum(pendapatan.lines, 'anggaran');
    const rencanaBelanja = sum(belanja.lines, 'anggaran');
    const rencanaPembiayaan = sum(pembiayaan.lines, 'anggaran');

    const kartu = [
        { group: pendapatan, net: false },
        { group: belanja, net: false },
        { group: pembiayaan, net: true },
    ];

    return (
        <section
            aria-label="Ringkasan APBDes"
            className="mm-dark relative overflow-hidden bg-navy py-14 text-white sm:py-16"
        >
            <CoastOrnament shape={3} tone="dark" corner="bottom-left" />
            <Container className="relative grid gap-10 lg:grid-cols-12 lg:gap-14">
                <div className="flex flex-col gap-5 lg:col-span-5">
                    <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-sand uppercase">
                        APBDes {transparency.year} · per {transparency.asOf}
                    </p>
                    <h2 className="font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-tight font-bold">
                        Gambaran singkat anggaran desa
                    </h2>
                    <KeteranganRingkas
                        pendapatan={rencanaPendapatan}
                        belanja={rencanaBelanja}
                        pembiayaan={rencanaPembiayaan}
                    />
                    {transparency.isSample && (
                        <p className="text-[0.875rem] leading-relaxed text-sky">
                            Angka contoh untuk memperlihatkan cara kerja CMS,
                            bukan APBDes Desa Marga Mulya.
                        </p>
                    )}
                </div>
                <Reveal className="lg:col-span-7">
                    <dl className="grid divide-y divide-white/20 border-y border-white/30">
                        {kartu.map(({ group, net }) => {
                            const anggaran = sum(group.lines, 'anggaran');
                            const realisasi = sum(group.lines, 'realisasi');
                            const value = percent(realisasi, anggaran);

                            return (
                                <div
                                    key={group.id}
                                    className="grid gap-x-6 gap-y-2 py-5 sm:grid-cols-[9rem_1fr] sm:items-center"
                                >
                                    <dt className="text-[1.0625rem] font-semibold">
                                        {group.title}
                                        <span className="mt-0.5 block text-[0.8125rem] font-normal text-sky">
                                            {group.description}
                                        </span>
                                    </dt>
                                    <dd className="flex flex-col gap-2">
                                        <span className="flex flex-wrap items-baseline gap-x-3">
                                            <CountUp
                                                value={realisasi / 1_000_000}
                                                className="font-display text-[clamp(2rem,3.4vw,2.75rem)] leading-none font-bold tabular-nums"
                                            />
                                            <span className="font-display text-[1.125rem] font-semibold">
                                                juta rupiah
                                            </span>
                                            <span className="text-[0.9375rem] text-sky">
                                                {net
                                                    ? 'neto, rencana '
                                                    : 'terealisasi dari rencana '}
                                                {rupiahRingkas(anggaran)}
                                            </span>
                                        </span>
                                        {!net && (
                                            <span className="flex items-center gap-3">
                                                <span
                                                    aria-hidden="true"
                                                    className="h-2 flex-1 overflow-hidden rounded-full bg-white/20"
                                                >
                                                    <span
                                                        className="block h-full rounded-full bg-sand"
                                                        style={{
                                                            width: `${Math.min(value, 100)}%`,
                                                        }}
                                                    />
                                                </span>
                                                <span className="w-14 text-right text-[0.9375rem] font-semibold tabular-nums">
                                                    {pct.format(value)}%
                                                </span>
                                            </span>
                                        )}
                                    </dd>
                                </div>
                            );
                        })}
                    </dl>
                </Reveal>
            </Container>
        </section>
    );
}

/** Dua donat: dari mana uang desa datang dan untuk apa dipakai (berdasarkan rencana). */
export function KomposisiAnggaran() {
    const pendapatan = kelompok('pendapatan');
    const belanja = kelompok('belanja');
    const blok = [
        {
            group: pendapatan,
            judul: 'Dari mana uang desa datang',
            ket: 'Rencana pendapatan menurut sumbernya',
        },
        {
            group: belanja,
            judul: 'Untuk apa uang desa dipakai',
            ket: 'Rencana belanja menurut bidangnya',
        },
    ];

    return (
        <section
            aria-label="Komposisi anggaran"
            className="relative overflow-hidden border-b border-stone bg-wash py-14 sm:py-16"
        >
            <Container className="grid gap-12 lg:grid-cols-2 lg:gap-16">
                {blok.map(({ group, judul, ket }) => {
                    const total = sum(group.lines, 'anggaran');

                    return (
                        <Reveal key={group.id} className="flex flex-col gap-6">
                            <div>
                                <h2 className="font-display text-[1.375rem] leading-snug font-bold text-navy">
                                    {judul}
                                </h2>
                                <p className="mm-muted mt-1 text-[0.9375rem] text-ink-muted">
                                    {ket}
                                </p>
                            </div>
                            <DonutChart
                                rows={group.lines
                                    .filter((l) => l.anggaran > 0)
                                    .map((l) => ({
                                        label: l.label,
                                        value: l.anggaran,
                                    }))}
                                tengah={
                                    total >= 1_000_000_000
                                        ? formatNumber(total / 1_000_000_000, 2)
                                        : formatNumber(total / 1_000_000, 0)
                                }
                                tengahKet={`${total >= 1_000_000_000 ? 'miliar' : 'juta'} rupiah`}
                                ariaLabel={`Diagram donat: ${judul}`}
                                formatNilai={rupiahRingkas}
                            />
                        </Reveal>
                    );
                })}
            </Container>
        </section>
    );
}

const tombolPil = (aktif: boolean) =>
    cn(
        'inline-flex min-h-11 items-center rounded-full border px-5 text-[0.9375rem] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy',
        aktif
            ? 'border-navy bg-navy text-white'
            : 'border-sky bg-white text-navy hover:bg-wash',
    );

/** Rincian per baris. Kotak penuh = rencana, isi tua = yang sudah terealisasi. */
export function RincianAnggaran() {
    const [dipilih, setDipilih] = useState<BudgetGroup['id']>('pendapatan');
    const group = kelompok(dipilih);
    const net = group.id === 'pembiayaan';
    const terbesar = Math.max(...group.lines.map((l) => l.anggaran), 1);
    const anggaran = sum(group.lines, 'anggaran');
    const realisasi = sum(group.lines, 'realisasi');

    return (
        <section aria-labelledby="rincian-title" className="py-14 sm:py-16">
            <Container className="flex flex-col gap-8">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h2
                            id="rincian-title"
                            className="font-display text-[clamp(1.5rem,2.6vw,2rem)] leading-tight font-bold text-navy"
                        >
                            Rencana dan realisasi per pos
                        </h2>
                        <p className="mm-muted mt-1 text-[0.9375rem] text-ink-muted">
                            Pilih kelompok untuk melihat tiap pos anggarannya.
                        </p>
                    </div>
                    <div
                        role="group"
                        aria-label="Kelompok anggaran"
                        className="flex flex-wrap gap-2"
                    >
                        {budgetGroups.map((g) => (
                            <button
                                key={g.id}
                                type="button"
                                aria-pressed={g.id === dipilih}
                                onClick={() => setDipilih(g.id)}
                                className={tombolPil(g.id === dipilih)}
                            >
                                {g.title}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid gap-x-12 gap-y-6 lg:grid-cols-12">
                    <div className="flex flex-col gap-2 lg:col-span-4">
                        <p className="text-[1.0625rem] font-semibold text-navy">
                            {group.title}
                        </p>
                        <p className="mm-muted text-[0.9375rem] text-ink-muted">
                            {group.description}
                        </p>
                        <p className="mt-3 font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-none font-bold text-navy tabular-nums">
                            {rupiahRingkas(realisasi)}
                        </p>
                        <p className="mm-muted text-[0.9375rem] text-ink-muted">
                            {net ? 'neto' : 'terealisasi'} dari rencana{' '}
                            {rupiahRingkas(anggaran)}
                        </p>
                        <ul className="mm-muted mt-4 grid gap-1.5 text-[0.8125rem] text-ink-muted">
                            <li className="flex items-center gap-2">
                                <span
                                    className="h-2.5 w-7 rounded-full bg-stone"
                                    aria-hidden="true"
                                />
                                Rencana (panjang penuh)
                            </li>
                            <li className="flex items-center gap-2">
                                <span
                                    className="h-2.5 w-7 rounded-full bg-navy"
                                    aria-hidden="true"
                                />
                                Sudah terealisasi
                            </li>
                        </ul>
                    </div>
                    <ul className="lg:col-span-8">
                        {group.lines.map((line) => {
                            const value = percent(
                                line.realisasi,
                                line.anggaran,
                            );

                            return (
                                <li
                                    key={line.label}
                                    className="border-b border-stone py-4 first:pt-0 last:border-b-0"
                                >
                                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                                        <p className="font-medium text-ink">
                                            {line.label}
                                        </p>
                                        <p className="text-[0.9375rem] font-semibold text-navy tabular-nums">
                                            {line.realisasi === 0
                                                ? 'Belum terealisasi'
                                                : `${pct.format(value)}%`}
                                        </p>
                                    </div>
                                    <div
                                        aria-hidden="true"
                                        className="mt-2 h-3 rounded-full bg-transparent"
                                    >
                                        <div
                                            className="h-full overflow-hidden rounded-full bg-stone"
                                            style={{
                                                width: `${Math.max((line.anggaran / terbesar) * 100, 4)}%`,
                                            }}
                                        >
                                            <div
                                                className="h-full rounded-full bg-navy"
                                                style={{
                                                    width: `${Math.min(value, 100)}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <p className="mm-muted mt-1.5 text-[0.875rem] text-ink-muted tabular-nums">
                                        {rupiahPenuh(line.realisasi)} dari{' '}
                                        {rupiahPenuh(line.anggaran)}
                                    </p>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </Container>
        </section>
    );
}

/** Penjelasan sederhana, termasuk peringatan agar persentase tidak dibaca sebagai nilai. */
export function CaraMembaca() {
    const butir = [
        {
            judul: 'Anggaran adalah rencana',
            isi: 'Angka yang disepakati di awal tahun lewat musyawarah dan Peraturan Desa tentang APBDes.',
        },
        {
            judul: 'Realisasi adalah yang sudah terjadi',
            isi: 'Pendapatan yang sudah diterima dan belanja yang sudah dibayarkan sampai tanggal laporan.',
        },
        {
            judul: 'Persentase bukan nilai',
            isi: 'Realisasi tinggi belum tentu baik, dan rendah belum tentu buruk. Dana dari pemerintah sering cair bertahap, dan kegiatan bisa berjalan lintas bulan. Lihat juga bukti kegiatannya.',
        },
    ];

    return (
        <section
            aria-labelledby="cara-membaca"
            className="border-t border-stone bg-white py-12 sm:py-14"
        >
            <Container>
                <h2
                    id="cara-membaca"
                    className="font-display text-[1.25rem] font-bold text-navy"
                >
                    Cara membaca angka ini
                </h2>
                <dl className="mt-6 grid gap-6 md:grid-cols-3 md:gap-10">
                    {butir.map((b) => (
                        <div
                            key={b.judul}
                            className="border-l-2 border-sand pl-4"
                        >
                            <dt className="font-semibold text-navy">
                                {b.judul}
                            </dt>
                            <dd className="mm-muted mt-1.5 text-[0.9375rem] leading-relaxed text-ink-muted">
                                {b.isi}
                            </dd>
                        </div>
                    ))}
                </dl>
                <p className="mm-muted mt-8 max-w-[52rem] text-[0.875rem] leading-relaxed text-ink-muted">
                    {transparency.legalNote} Ada pertanyaan tentang anggaran?
                    Sampaikan lewat halaman Kontak.
                </p>
            </Container>
        </section>
    );
}
