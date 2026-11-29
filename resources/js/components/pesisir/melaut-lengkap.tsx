import { Anchor, Ship, TriangleAlert } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { cn } from '@/lib/utils';
import type { Profil } from './peta-tipe';
import {
    KartuKosong,
    Lencana,
    pilihClass,
    SEL_JAM,
    useJson,
    type Keadaan,
    type Melaut,
    type Pilihan,
} from './umum';

const STATUS_LABEL: Record<string, string> = {
    ok: 'Baik',
    info: 'Baik',
    waspada: 'Waspada',
    bahaya: 'Bahaya',
};

function lokalIso(d: Date) {
    const p = (n: number) => String(n).padStart(2, '0');

    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

type Query = {
    perahu: string;
    zona: string;
    panjang: string;
    berangkat: string;
    durasi: string;
};

/** Permintaan dari peta: isi daerah dan waktu, lalu langsung nilai. `id` berubah pada setiap tekan tombol. */
export type PermintaanCek = {
    id: number;
    zona: string;
    berangkat: string;
};

export function MelautLengkap({
    pilihan,
    profil,
    onProfil,
    permintaan,
    onPilihan,
}: {
    pilihan: Keadaan<Pilihan>;
    /** Profil perahu dipakai bersama peta di atas. */
    profil: Profil;
    onProfil: (p: Partial<Profil>) => void;
    permintaan: PermintaanCek | null;
    onPilihan?: (p: {
        perahu: string;
        zona: string;
        panjang: number | null;
    }) => void;
}) {
    const [lokal, setLokal] = useState({ zona: '', berangkat: '' });
    const form: Query = { ...profil, ...lokal };
    // Query yang sudah dikirim. null = belum menilai; string kosong dipakai untuk "sekarang".
    const [dikirim, setDikirim] = useState<Query | null>(null);
    const [galatForm, setGalatForm] = useState<string | null>(null);

    const data = pilihan.data;
    const perahu = form.perahu || data?.bawaan.perahu || '';
    const zona = form.zona || data?.bawaan.zona || '';

    const perahuTerpilih = data?.perahu.find((p) => p.kunci === perahu);
    const zonaTerpilih = data?.zona.find((z) => z.kunci === zona);
    const panjangBawaan = perahuTerpilih?.panjang_bawaan_m;
    const durasiBawaan = zonaTerpilih?.durasi_bawaan_jam;

    // Batas isian waktu berangkat sesuai aturan server: 3 jam lalu sampai 6 hari ke depan.
    const [batas] = useState(() => {
        const sekarang = Date.now();

        return {
            min: lokalIso(new Date(sekarang - 3 * 3600_000)),
            max: lokalIso(new Date(sekarang + 6 * 24 * 3600_000)),
        };
    });

    // Bagikan pilihan ke Tanya Laut.
    useEffect(() => {
        if (!data) {
            return;
        }

        const panjang = Number(form.panjang || panjangBawaan || 0);

        onPilihan?.({ perahu, zona, panjang: panjang > 0 ? panjang : null });
    }, [data, perahu, zona, form.panjang, panjangBawaan, onPilihan]);

    const url = useMemo(() => {
        if (!dikirim) {
            return null;
        }

        const q = new URLSearchParams();

        if (dikirim.perahu) q.set('perahu', dikirim.perahu);
        if (dikirim.zona) q.set('zona', dikirim.zona);
        if (dikirim.panjang) q.set('panjang', dikirim.panjang);
        if (dikirim.berangkat) q.set('berangkat', dikirim.berangkat);
        if (dikirim.durasi) q.set('durasi', dikirim.durasi);

        return `/pesisir/melaut?${q.toString()}`;
    }, [dikirim]);

    const hasil = useJson<Melaut>(url);

    function ubah<K extends keyof Query>(kunci: K, nilai: Query[K]) {
        if (kunci === 'zona' || kunci === 'berangkat') {
            setLokal((l) => ({ ...l, [kunci]: nilai }));
        } else {
            onProfil({ [kunci]: nilai });
        }
    }

    // Tombol "Cek perjalanan ke lokasi ini" di peta: isi daerah dan waktu, lalu langsung nilai.
    useEffect(() => {
        if (!permintaan) {
            return;
        }

        setLokal({ zona: permintaan.zona, berangkat: permintaan.berangkat });
        setGalatForm(null);
        setDikirim({
            perahu: profil.perahu || pilihan.data?.bawaan.perahu || '',
            zona: permintaan.zona,
            panjang: profil.panjang,
            berangkat: permintaan.berangkat,
            durasi: profil.durasi,
        });
        // Hanya bereaksi pada permintaan baru, bukan pada perubahan profil sesudahnya.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [permintaan]);

    function saatKirim(e: FormEvent) {
        e.preventDefault();
        setGalatForm(null);

        if (form.berangkat) {
            const t = new Date(form.berangkat).getTime();

            if (
                Number.isNaN(t) ||
                t < Date.now() - 3 * 3600_000 ||
                t > Date.now() + 6 * 24 * 3600_000
            ) {
                setGalatForm(
                    'Waktu berangkat harus antara 3 jam lalu dan 6 hari ke depan.',
                );

                return;
            }
        }

        setDikirim({ ...form, perahu, zona });
    }

    const indikator = [...(hasil.data?.indikator ?? [])].sort((a, b) => {
        const urut = { bahaya: 0, waspada: 1, info: 2, ok: 3 } as Record<
            string,
            number
        >;

        return (urut[a.status] ?? 4) - (urut[b.status] ?? 4);
    });

    return (
        <article
            id="cek-layak-melaut"
            aria-labelledby="melaut-lengkap-title"
            className="flex flex-col gap-6 border border-stone bg-white p-5 sm:p-7"
        >
            <header className="flex items-center gap-3">
                <Ship className="size-5 text-steel" aria-hidden="true" />
                <h2
                    id="melaut-lengkap-title"
                    className="font-display text-[1.375rem] leading-tight font-semibold text-navy"
                >
                    Cek layak melaut
                </h2>
            </header>

            {pilihan.status === 'gagal' ? (
                <KartuKosong
                    keadaan="gagal"
                    judulGagal="Form layak melaut belum bisa dimuat."
                />
            ) : !data ? (
                <KartuKosong keadaan="memuat" judulGagal="" />
            ) : (
                <form
                    onSubmit={saatKirim}
                    className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
                >
                    <label className="flex flex-col gap-1.5 text-[0.8125rem] font-semibold text-ink-muted">
                        <span className="mm-muted">Jenis perahu</span>
                        <select
                            value={perahu}
                            onChange={(e) => {
                                onProfil({
                                    perahu: e.target.value,
                                    panjang: '',
                                });
                            }}
                            className={pilihClass}
                        >
                            {data.perahu.map((p) => (
                                <option key={p.kunci} value={p.kunci}>
                                    {p.nama}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="flex flex-col gap-1.5 text-[0.8125rem] font-semibold text-ink-muted">
                        <span className="mm-muted">Panjang perahu (m)</span>
                        <input
                            type="number"
                            inputMode="decimal"
                            min={3}
                            max={40}
                            step="0.5"
                            value={form.panjang}
                            placeholder={
                                panjangBawaan ? String(panjangBawaan) : ''
                            }
                            onChange={(e) => ubah('panjang', e.target.value)}
                            className={pilihClass}
                        />
                    </label>
                    <label className="flex flex-col gap-1.5 text-[0.8125rem] font-semibold text-ink-muted">
                        <span className="mm-muted">Daerah tangkap</span>
                        <select
                            value={zona}
                            onChange={(e) => ubah('zona', e.target.value)}
                            className={pilihClass}
                        >
                            {data.zona.map((z) => (
                                <option key={z.kunci} value={z.kunci}>
                                    {z.nama}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="flex flex-col gap-1.5 text-[0.8125rem] font-semibold text-ink-muted">
                        <span className="mm-muted">Waktu berangkat</span>
                        <input
                            type="datetime-local"
                            min={batas.min}
                            max={batas.max}
                            value={form.berangkat}
                            onChange={(e) => ubah('berangkat', e.target.value)}
                            className={pilihClass}
                        />
                    </label>
                    <label className="flex flex-col gap-1.5 text-[0.8125rem] font-semibold text-ink-muted">
                        <span className="mm-muted">Lama di laut (jam)</span>
                        <input
                            type="number"
                            inputMode="numeric"
                            min={1}
                            max={48}
                            step={1}
                            value={form.durasi}
                            placeholder={
                                durasiBawaan ? String(durasiBawaan) : ''
                            }
                            onChange={(e) => ubah('durasi', e.target.value)}
                            className={pilihClass}
                        />
                    </label>

                    <div className="flex flex-col gap-2 sm:col-span-2 lg:col-span-5">
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                            <button
                                type="submit"
                                disabled={hasil.status === 'memuat' && !!url}
                                className="inline-flex min-h-12 items-center gap-2 bg-navy px-6 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-steel disabled:opacity-60"
                            >
                                <Ship className="size-4" aria-hidden="true" />
                                {hasil.status === 'memuat' && url
                                    ? 'Menilai…'
                                    : 'Nilai kelayakan'}
                            </button>
                            <p className="mm-muted text-[0.8125rem] text-ink-muted">
                                Kosongkan waktu berangkat untuk menilai mulai
                                sekarang.
                            </p>
                        </div>
                        {galatForm && (
                            <p
                                role="alert"
                                className="text-[0.9375rem] text-[#9b1c1c]"
                            >
                                {galatForm}
                            </p>
                        )}
                    </div>
                </form>
            )}

            <div aria-live="polite" className="flex flex-col gap-6">
                {url && hasil.status === 'memuat' && (
                    <KartuKosong keadaan="memuat" judulGagal="" />
                )}
                {url && hasil.status === 'gagal' && (
                    <p
                        role="alert"
                        className="text-[1rem] leading-[1.6] text-ink"
                    >
                        Penilaian belum bisa dimuat. Kalau waktu berangkat yang
                        diisi lebih dari 6 hari ke depan atau lebih dari 3 jam
                        lalu, ubah dulu. Kalau masih gagal, cek Info BMKG atau
                        tanya perangkat desa sebelum berangkat.
                    </p>
                )}

                {hasil.data && (
                    <>
                        <div className="flex flex-col gap-3 border-t border-stone pt-6">
                            <Lencana
                                nilai={hasil.data.keputusan}
                                label={hasil.data.label}
                            />
                            <p className="mm-muted text-[0.875rem] text-ink-muted">
                                {hasil.data.perahu.nama
                                    ? `${hasil.data.perahu.nama} · `
                                    : ''}
                                {hasil.data.zona.nama} ·{' '}
                                {hasil.data.jendela.label}
                            </p>
                            <p className="max-w-[48rem] text-[1.0625rem] leading-[1.65] text-ink">
                                {hasil.data.ringkasan}
                            </p>
                            {hasil.data.saran?.pulang_sebelum_label && (
                                <p className="flex gap-2.5 text-[0.9375rem] leading-[1.55] text-ink">
                                    <Anchor
                                        className="mt-0.5 size-4 shrink-0 text-steel"
                                        aria-hidden="true"
                                    />
                                    Sebaiknya sudah pulang sebelum{' '}
                                    {hasil.data.saran.pulang_sebelum_label}.
                                </p>
                            )}
                            {hasil.data.saran?.berangkat_alternatif_label && (
                                <p className="flex gap-2.5 text-[0.9375rem] leading-[1.55] text-ink">
                                    <Anchor
                                        className="mt-0.5 size-4 shrink-0 text-steel"
                                        aria-hidden="true"
                                    />
                                    Waktu berangkat yang lebih baik:{' '}
                                    {
                                        hasil.data.saran
                                            .berangkat_alternatif_label
                                    }
                                    .
                                </p>
                            )}
                        </div>

                        {indikator.length > 0 && (
                            <div>
                                <h3 className="mm-muted mb-2 text-[0.8125rem] font-semibold tracking-[0.08em] text-ink-muted uppercase">
                                    Indikator
                                </h3>
                                <ul className="grid gap-x-8 divide-y divide-stone border-y border-stone md:grid-cols-2 md:divide-y-0">
                                    {indikator.map((i) => (
                                        <li
                                            key={i.nama}
                                            className="flex gap-3 border-stone py-3 md:border-b"
                                        >
                                            <TriangleAlert
                                                className={cn(
                                                    'mt-0.5 size-4 shrink-0',
                                                    i.status === 'bahaya'
                                                        ? 'text-[#9b1c1c]'
                                                        : i.status === 'waspada'
                                                          ? 'text-[#8a6a12]'
                                                          : 'text-steel',
                                                )}
                                                aria-hidden="true"
                                            />
                                            <span className="text-[0.9375rem] leading-[1.55] text-ink">
                                                <strong className="font-semibold">
                                                    {i.nama}
                                                </strong>{' '}
                                                <span className="mm-muted text-[0.8125rem] text-ink-muted">
                                                    (
                                                    {STATUS_LABEL[i.status] ??
                                                        i.status}
                                                    )
                                                </span>
                                                {i.nilai !== undefined &&
                                                i.nilai !== null
                                                    ? ` · ${i.nilai}${i.satuan ? ` ${i.satuan}` : ''}`
                                                    : ''}
                                                {i.pesan ? (
                                                    <>
                                                        <br />
                                                        <span className="mm-muted text-ink-muted">
                                                            {i.pesan}
                                                        </span>
                                                    </>
                                                ) : null}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {hasil.data.jam.length > 0 && (
                            <div className="flex flex-col gap-3">
                                <h3 className="mm-muted text-[0.8125rem] font-semibold tracking-[0.08em] text-ink-muted uppercase">
                                    Kondisi tiap jam
                                </h3>
                                <ul
                                    className="flex h-3 gap-px"
                                    aria-label="Kondisi laut per jam selama perjalanan"
                                >
                                    {hasil.data.jam.map((j) => (
                                        <li
                                            key={`${j.waktu ?? ''}${j.jam}`}
                                            title={`${j.jam} WIB: ${STATUS_LABEL[j.status] ?? j.status}`}
                                            className={cn(
                                                'min-w-0 flex-1',
                                                SEL_JAM[j.status] ?? 'bg-stone',
                                            )}
                                        />
                                    ))}
                                </ul>
                                <div className="overflow-x-auto border border-stone">
                                    <table className="w-full min-w-[34rem] border-collapse text-left text-[0.875rem]">
                                        <caption className="sr-only">
                                            Angin, hembusan, gelombang, dan
                                            hujan per jam
                                        </caption>
                                        <thead className="bg-wash text-ink-muted">
                                            <tr>
                                                <th
                                                    scope="col"
                                                    className="px-3 py-2.5 font-semibold"
                                                >
                                                    Jam
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-3 py-2.5 font-semibold"
                                                >
                                                    Kondisi
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-3 py-2.5 font-semibold"
                                                >
                                                    Angin (kn)
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-3 py-2.5 font-semibold"
                                                >
                                                    Hembusan (kn)
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-3 py-2.5 font-semibold"
                                                >
                                                    Ombak (m)
                                                </th>
                                                <th
                                                    scope="col"
                                                    className="px-3 py-2.5 font-semibold"
                                                >
                                                    Hujan (mm)
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-stone tabular-nums">
                                            {hasil.data.jam.map((j) => (
                                                <tr
                                                    key={`${j.waktu ?? ''}${j.jam}`}
                                                >
                                                    <th
                                                        scope="row"
                                                        className="px-3 py-2 font-semibold text-ink"
                                                    >
                                                        {j.jam}
                                                    </th>
                                                    <td className="px-3 py-2">
                                                        <span className="inline-flex items-center gap-2">
                                                            <span
                                                                aria-hidden="true"
                                                                className={cn(
                                                                    'size-2.5',
                                                                    SEL_JAM[
                                                                        j.status
                                                                    ] ??
                                                                        'bg-stone',
                                                                )}
                                                            />
                                                            {STATUS_LABEL[
                                                                j.status
                                                            ] ?? j.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-3 py-2">
                                                        {j.angin_kn ?? '-'}
                                                        {j.arah_angin
                                                            ? ` ${j.arah_angin}`
                                                            : ''}
                                                    </td>
                                                    <td className="px-3 py-2">
                                                        {j.hembusan_kn ?? '-'}
                                                    </td>
                                                    <td className="px-3 py-2">
                                                        {j.gelombang_m ?? '-'}
                                                    </td>
                                                    <td className="px-3 py-2">
                                                        {j.hujan_mm ?? '-'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {hasil.data.data_kurang &&
                            hasil.data.data_kurang.length > 0 && (
                                <p className="border-l-[3px] border-[#8a6a12] bg-[#f3e9c6] px-4 py-3 text-[0.9375rem] leading-[1.55] text-[#5c4709]">
                                    Data belum lengkap:{' '}
                                    {hasil.data.data_kurang.join(', ')}.
                                    Penilaian di atas lebih berhati-hati dari
                                    biasanya.
                                </p>
                            )}

                        {hasil.data.catatan &&
                            hasil.data.catatan.length > 0 && (
                                <ul className="mm-muted flex flex-col gap-1 text-[0.8125rem] leading-[1.55] text-ink-muted">
                                    {hasil.data.catatan.map((c) => (
                                        <li key={c}>{c}</li>
                                    ))}
                                </ul>
                            )}
                    </>
                )}
            </div>
        </article>
    );
}
