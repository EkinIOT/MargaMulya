import { Download } from 'lucide-react';
import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { Container, formatNumber, SampleBadge } from './primitives';

export type DataDesaKelompok = {
    id: number;
    category: string;
    title: string;
    unit: string;
    isSample: boolean;
    rows: { label: string; value: number }[];
};

type Mode = 'jumlah' | 'persen';

/** Biru tua ke biru muda. Ujung terang tetap memenuhi kontras 2:1 dan setiap batang berlabel angka. */
const BIRU_TUA = [0x19, 0x3b, 0x50];
const BIRU_MUDA = [0x7b, 0xa3, 0xba];

function warnaBatang(index: number, jumlah: number) {
    const t = jumlah <= 1 ? 0 : index / (jumlah - 1);
    const [r, g, b] = BIRU_TUA.map((dari, i) =>
        Math.round(dari + (BIRU_MUDA[i] - dari) * t),
    );

    return `rgb(${r} ${g} ${b})`;
}

function persen(value: number, total: number) {
    return total > 0 ? (value / total) * 100 : 0;
}

function formatPersen(nilai: number) {
    return `${formatNumber(nilai, 1)}%`;
}

function formatAngka(nilai: number) {
    return formatNumber(nilai, Number.isInteger(nilai) ? 0 : 2);
}

function unduhCsv(kelompok: DataDesaKelompok, total: number) {
    const baris = [
        ['Kategori', `Jumlah (${kelompok.unit})`, 'Persentase', 'Keterangan'],
        ...kelompok.rows.map((row) => [
            row.label,
            String(row.value),
            persen(row.value, total).toFixed(1),
            kelompok.isSample ? 'Data Contoh' : 'Data resmi desa',
        ]),
    ];
    const isi = baris
        .map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(','))
        .join('\n');
    const blob = new Blob([`﻿${isi}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const tautan = document.createElement('a');
    tautan.href = url;
    tautan.download = `data-desa-${kelompok.id}-marga-mulya.csv`;
    document.body.appendChild(tautan);
    tautan.click();
    tautan.remove();
    URL.revokeObjectURL(url);
}

type Bentuk = 'donat' | 'kolom' | 'batang';

/** Bentuk grafik mengikuti isi data, bukan pilihan admin: komposisi kecil jadi donat, usia jadi kolom, sisanya batang. */
function pilihBentuk(kelompok: DataDesaKelompok): Bentuk {
    if (kelompok.rows.length >= 3 && /umur|usia/i.test(kelompok.title)) {
        return 'kolom';
    }

    if (kelompok.rows.length <= 4) {
        return 'donat';
    }

    return 'batang';
}

const LEBAR_DASAR: Record<Bentuk, number> = { donat: 5, kolom: 7, batang: 6 };

const KELAS_LEBAR: Record<number, string> = {
    5: 'lg:col-span-5',
    6: 'lg:col-span-6',
    7: 'lg:col-span-7',
    12: 'lg:col-span-12',
};

/** Susun kartu per baris 12 kolom. Sisa kolom diberikan ke kartu terakhir supaya tidak ada ruang kosong. */
function susunLebar(bentuk: Bentuk[]): number[] {
    const hasil: number[] = [];
    let baris: number[] = [];
    let jumlah = 0;

    const tutup = () => {
        if (baris.length === 0) {
            return;
        }

        const sisa = 12 - jumlah;
        baris.forEach((w, i) =>
            hasil.push(
                baris.length === 1 ? 12 : i === baris.length - 1 ? w + sisa : w,
            ),
        );
        baris = [];
        jumlah = 0;
    };

    bentuk.forEach((b) => {
        const w = LEBAR_DASAR[b];

        if (jumlah + w > 12) {
            tutup();
        }

        baris.push(w);
        jumlah += w;
    });
    tutup();

    return hasil;
}

const WARNA_IRISAN = ['#193b50', '#5b8aa3', '#c8b89e', '#9db8c7'];

function Donat({
    kelompok,
    total,
    mode,
}: {
    kelompok: DataDesaKelompok;
    total: number;
    mode: Mode;
}) {
    const keliling = 2 * Math.PI * 44;
    const celah = kelompok.rows.length > 1 ? 2.5 : 0;
    let mulai = 0;
    const irisan = kelompok.rows.map((row, i) => {
        const panjang = (persen(row.value, total) / 100) * keliling;
        const bagian = {
            row,
            warna: WARNA_IRISAN[i % WARNA_IRISAN.length],
            panjang: Math.max(panjang - celah, 0),
            geser: -mulai,
        };
        mulai += panjang;

        return bagian;
    });

    return (
        <div className="mt-6 flex flex-1 flex-wrap items-center gap-x-8 gap-y-6">
            <div className="relative size-44 shrink-0 sm:size-48">
                <svg
                    viewBox="0 0 120 120"
                    className="size-full -rotate-90"
                    role="img"
                    aria-label={`Diagram donat: ${kelompok.title}`}
                >
                    <circle
                        cx="60"
                        cy="60"
                        r="44"
                        fill="none"
                        stroke="#e9eff2"
                        strokeWidth="18"
                    />
                    {irisan.map(({ row, warna, panjang, geser }) => (
                        <circle
                            key={row.label}
                            cx="60"
                            cy="60"
                            r="44"
                            fill="none"
                            stroke={warna}
                            strokeWidth="18"
                            strokeDasharray={`${panjang} ${keliling}`}
                            strokeDashoffset={geser}
                        >
                            <title>{`${row.label}: ${formatAngka(row.value)} ${kelompok.unit} (${formatPersen(persen(row.value, total))})`}</title>
                        </circle>
                    ))}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="font-display text-[1.5rem] leading-none font-bold text-navy tabular-nums">
                        {formatAngka(total)}
                    </span>
                    <span className="mm-muted mt-1 text-[0.8125rem] text-ink-muted">
                        {kelompok.unit}
                    </span>
                </div>
            </div>
            <ul className="grid min-w-[12rem] flex-1 gap-3.5">
                {irisan.map(({ row, warna }) => (
                    <li key={row.label} className="flex items-start gap-3">
                        <span
                            className="mt-1.5 size-3.5 shrink-0 rounded-[3px]"
                            style={{ backgroundColor: warna }}
                            aria-hidden="true"
                        />
                        <span className="min-w-0 flex-1">
                            <span className="block text-[0.9375rem] text-ink">
                                {row.label}
                            </span>
                            <span className="block font-display text-[1.375rem] leading-tight font-bold text-navy tabular-nums">
                                {mode === 'persen'
                                    ? formatPersen(persen(row.value, total))
                                    : formatAngka(row.value)}
                            </span>
                            <span className="mm-muted block text-[0.8125rem] text-ink-muted tabular-nums">
                                {mode === 'persen'
                                    ? `${formatAngka(row.value)} ${kelompok.unit}`
                                    : formatPersen(persen(row.value, total))}
                            </span>
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function Kolom({
    kelompok,
    total,
    mode,
}: {
    kelompok: DataDesaKelompok;
    total: number;
    mode: Mode;
}) {
    const nilai = (value: number) =>
        mode === 'persen' ? persen(value, total) : value;
    const maks = Math.max(...kelompok.rows.map((r) => nilai(r.value)), 1);
    const terbesar = Math.max(...kelompok.rows.map((r) => r.value));

    return (
        <ul
            className="mt-8 flex min-h-64 flex-1 items-stretch gap-2 sm:gap-4"
            aria-label={kelompok.title}
        >
            {kelompok.rows.map((row, i) => (
                <li
                    key={`${row.label}-${i}`}
                    title={`${row.label}: ${formatAngka(row.value)} ${kelompok.unit} (${formatPersen(persen(row.value, total))})`}
                    className="flex h-full min-w-0 flex-1 flex-col justify-end"
                >
                    <span className="mb-1.5 text-center text-[0.875rem] font-semibold text-navy tabular-nums">
                        {mode === 'persen'
                            ? formatPersen(nilai(row.value))
                            : formatAngka(row.value)}
                    </span>
                    <div
                        className="flex flex-1 items-end"
                        style={{ minHeight: 0 }}
                    >
                        <div
                            className="w-full rounded-t-[4px] transition-[height] duration-500 motion-reduce:transition-none"
                            style={{
                                height: `${(nilai(row.value) / maks) * 100}%`,
                                backgroundColor:
                                    row.value === terbesar
                                        ? '#193b50'
                                        : '#7ba3ba',
                            }}
                        />
                    </div>
                    <span className="mt-2 border-t border-sky pt-2 text-center text-[0.8125rem] text-ink sm:text-[0.875rem]">
                        {row.label}
                    </span>
                </li>
            ))}
        </ul>
    );
}

function Batang({
    kelompok,
    total,
    mode,
}: {
    kelompok: DataDesaKelompok;
    total: number;
    mode: Mode;
}) {
    const nilaiBatang = (value: number) =>
        mode === 'persen' ? persen(value, total) : value;
    const maks = Math.max(...kelompok.rows.map((r) => nilaiBatang(r.value)), 1);

    return (
        <ul className="mt-6 grid gap-4">
            {kelompok.rows.map((row, i) => {
                const bagian = persen(row.value, total);

                return (
                    <li
                        key={`${row.label}-${i}`}
                        title={`${row.label}: ${formatAngka(row.value)} ${kelompok.unit} (${formatPersen(bagian)})`}
                    >
                        <div className="flex items-baseline justify-between gap-4 text-[0.9375rem]">
                            <span className="text-ink">{row.label}</span>
                            <span className="font-semibold text-navy tabular-nums">
                                {mode === 'persen'
                                    ? formatPersen(bagian)
                                    : formatAngka(row.value)}
                            </span>
                        </div>
                        <div
                            className="mt-1.5 h-3.5 rounded-[4px] bg-wash"
                            aria-hidden="true"
                        >
                            <div
                                className="h-full rounded-[4px] transition-[width] duration-500 motion-reduce:transition-none"
                                style={{
                                    width: `${(nilaiBatang(row.value) / maks) * 100}%`,
                                    backgroundColor: warnaBatang(
                                        i,
                                        kelompok.rows.length,
                                    ),
                                }}
                            />
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}

function Grafik({
    kelompok,
    mode,
    lebar,
}: {
    kelompok: DataDesaKelompok;
    mode: Mode;
    lebar: number;
}) {
    const total = kelompok.rows.reduce((jumlah, r) => jumlah + r.value, 0);
    const terbesar = kelompok.rows.reduce((a, b) =>
        b.value > a.value ? b : a,
    );
    const bentuk = pilihBentuk(kelompok);
    const Isi = { donat: Donat, kolom: Kolom, batang: Batang }[bentuk];

    return (
        <article
            className={cn(
                'flex flex-col rounded-lg border border-sky bg-white p-5 sm:p-7',
                KELAS_LEBAR[lebar],
            )}
        >
            <header className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3 className="font-display text-[1.25rem] leading-snug font-bold text-navy">
                        {kelompok.title}
                    </h3>
                    <p className="mm-muted mt-1 text-[0.9375rem] text-ink-muted">
                        Total {formatAngka(total)} {kelompok.unit}
                    </p>
                </div>
                {kelompok.isSample && <SampleBadge />}
            </header>

            <Isi kelompok={kelompok} total={total} mode={mode} />

            <p className="mt-6 rounded-md bg-wash px-4 py-3 text-[0.9375rem] text-ink">
                Terbanyak: <strong>{terbesar.label}</strong>, sekitar{' '}
                {formatPersen(persen(terbesar.value, total))} dari total.
            </p>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-sky pt-4">
                <details className="group min-w-0 flex-1">
                    <summary className="inline-flex min-h-11 cursor-pointer items-center text-[0.9375rem] font-semibold text-navy underline underline-offset-4">
                        Lihat sebagai tabel
                    </summary>
                    <div className="mt-3 overflow-x-auto">
                        <table className="w-full min-w-[20rem] text-left text-[0.9375rem]">
                            <caption className="sr-only">
                                {kelompok.title}
                            </caption>
                            <thead>
                                <tr className="border-b border-sky text-ink-muted">
                                    <th
                                        scope="col"
                                        className="py-2 pr-4 font-semibold"
                                    >
                                        Kategori
                                    </th>
                                    <th
                                        scope="col"
                                        className="py-2 pr-4 text-right font-semibold"
                                    >
                                        Jumlah ({kelompok.unit})
                                    </th>
                                    <th
                                        scope="col"
                                        className="py-2 text-right font-semibold"
                                    >
                                        Persentase
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {kelompok.rows.map((row, i) => (
                                    <tr
                                        key={`${row.label}-${i}`}
                                        className="border-b border-wash"
                                    >
                                        <th
                                            scope="row"
                                            className="py-2 pr-4 font-normal text-ink"
                                        >
                                            {row.label}
                                        </th>
                                        <td className="py-2 pr-4 text-right tabular-nums">
                                            {formatAngka(row.value)}
                                        </td>
                                        <td className="py-2 text-right tabular-nums">
                                            {formatPersen(
                                                persen(row.value, total),
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <p className="mt-2 text-[0.8125rem] text-ink-muted">
                            Persentase dibulatkan satu angka desimal, jadi
                            jumlahnya bisa berbeda tipis dari 100%.
                        </p>
                    </div>
                </details>
                <button
                    type="button"
                    onClick={() => unduhCsv(kelompok, total)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-md border border-sky px-4 text-[0.9375rem] font-semibold text-navy transition-colors hover:bg-wash focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                >
                    <Download className="size-4" aria-hidden="true" />
                    Unduh CSV
                </button>
            </div>
        </article>
    );
}

const tombolPil = (aktif: boolean) =>
    cn(
        'inline-flex min-h-11 items-center rounded-full border px-5 text-[0.9375rem] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy',
        aktif
            ? 'border-navy bg-navy text-white'
            : 'border-sky bg-white text-navy hover:bg-wash',
    );

/** Data desa yang dikelola admin: pilih kategori, ganti tampilan jumlah atau persentase. */
export function DataDesa({ kelompok }: { kelompok: DataDesaKelompok[] }) {
    const kategori = useMemo(
        () => Array.from(new Set(kelompok.map((k) => k.category))),
        [kelompok],
    );
    const [dipilih, setDipilih] = useState(kategori[0] ?? '');
    const [mode, setMode] = useState<Mode>('jumlah');
    const aktif = kategori.includes(dipilih) ? dipilih : (kategori[0] ?? '');

    const tampil = kelompok.filter((k) => k.category === aktif);
    const lebar = susunLebar(tampil.map(pilihBentuk));

    if (kelompok.length === 0) {
        return (
            <Container className="pb-16">
                <p className="rounded-lg border border-dashed border-ink-muted p-6 text-ink-muted">
                    Data desa belum diisi. Pemerintah Desa dapat menambahkannya
                    lewat halaman admin.
                </p>
            </Container>
        );
    }

    return (
        <section aria-label="Data desa" className="pb-16 sm:pb-20">
            <Container className="grid gap-8">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div
                        role="group"
                        aria-label="Kategori data"
                        className="flex flex-wrap gap-2"
                    >
                        {kategori.map((nama) => (
                            <button
                                key={nama}
                                type="button"
                                aria-pressed={nama === aktif}
                                onClick={() => setDipilih(nama)}
                                className={tombolPil(nama === aktif)}
                            >
                                {nama}
                            </button>
                        ))}
                    </div>
                    <div
                        role="group"
                        aria-label="Tampilan angka"
                        className="inline-flex gap-1 rounded-full border border-sky bg-white p-1"
                    >
                        {(
                            [
                                ['jumlah', 'Jumlah'],
                                ['persen', 'Persentase'],
                            ] as const
                        ).map(([nilai, label]) => (
                            <button
                                key={nilai}
                                type="button"
                                aria-pressed={mode === nilai}
                                onClick={() => setMode(nilai)}
                                className={cn(
                                    'inline-flex min-h-10 items-center rounded-full px-5 text-[0.9375rem] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy',
                                    mode === nilai
                                        ? 'bg-navy text-white'
                                        : 'text-navy hover:bg-wash',
                                )}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid items-stretch gap-6 lg:grid-cols-12">
                    {tampil.map((k, i) => (
                        <Grafik
                            key={k.id}
                            kelompok={k}
                            mode={mode}
                            lebar={lebar[i]}
                        />
                    ))}
                </div>
            </Container>
        </section>
    );
}
