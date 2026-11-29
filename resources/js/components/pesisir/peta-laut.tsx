import {
    Anchor,
    ChevronDown,
    ChevronUp,
    LoaderCircle,
    Pause,
    Play,
    RefreshCw,
    Ship,
    TriangleAlert,
    X,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { SandRule } from '../home/ornaments';
import {
    angka,
    keInputWaktu,
    KEPUTUSAN,
    keputusanAman,
    LAPIS,
    jarakWaktu,
    labelLangkah,
    labelPendek,
    SKALA,
    type LapisId,
    type PetaData,
    type Profil,
    type TitikLaut,
} from './peta-tipe';
import { pilihClass, type Keadaan, type Pilihan } from './umum';

const PetaLeafletLaut = lazy(() => import('./peta-leaflet-laut'));

const DISCLAIMER =
    'Peta ini merupakan alat bantu perencanaan berdasarkan prakiraan model. Kondisi laut aktual dapat berubah. Selalu perhatikan informasi resmi BMKG, BPBD, dan syahbandar sebelum berangkat.';

const JEDA_PUTAR_MS = 2000;

function useTunda<T>(nilai: T, ms: number): T {
    const [tunda, setTunda] = useState(nilai);

    useEffect(() => {
        const t = window.setTimeout(() => setTunda(nilai), ms);

        return () => window.clearTimeout(t);
    }, [nilai, ms]);

    return tunda;
}

type Muat = {
    status: 'memuat' | 'siap' | 'gagal';
    data: PetaData | null;
};

/** Ambil data peta sekali per profil. Data lama tetap tampil selama dihitung ulang. */
/** Jam di Marga Mulya (WIB), diperbarui tiap 30 detik. Memakai zona waktu Asia/Jakarta, bukan jam perangkat. */
function useJamSetempat(): { jam: string; tanggal: string } {
    const baca = () => ({
        jam: new Intl.DateTimeFormat('id-ID', {
            timeZone: 'Asia/Jakarta',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        })
            .format(new Date())
            .replace(':', '.'),
        tanggal: new Intl.DateTimeFormat('id-ID', {
            timeZone: 'Asia/Jakarta',
            weekday: 'long',
            day: 'numeric',
            month: 'long',
        }).format(new Date()),
    });
    const [waktuSetempat, setWaktuSetempat] = useState(baca);

    useEffect(() => {
        const id = window.setInterval(() => setWaktuSetempat(baca()), 30_000);

        return () => window.clearInterval(id);
    }, []);

    return waktuSetempat;
}

function usePeta(profil: Profil) {
    const tunda = useTunda(profil, 450);
    const [muat, setMuat] = useState<Muat>({ status: 'memuat', data: null });
    const [ulang, setUlang] = useState(0);

    const url = useMemo(() => {
        const q = new URLSearchParams();

        if (tunda.perahu) q.set('perahu', tunda.perahu);
        if (tunda.panjang) q.set('panjang', tunda.panjang);
        if (tunda.durasi) q.set('durasi', tunda.durasi);

        const teks = q.toString();

        return `/pesisir/peta${teks ? `?${teks}` : ''}`;
    }, [tunda]);

    useEffect(() => {
        const batal = new AbortController();
        let tunggu: number | undefined;

        setMuat((m) => ({ status: 'memuat', data: m.data }));

        fetch(url, {
            headers: { Accept: 'application/json' },
            signal: batal.signal,
        })
            .then((res) => {
                if (!res.ok) {
                    throw new Error(String(res.status));
                }

                return res.json() as Promise<PetaData>;
            })
            .then((data) => setMuat({ status: 'siap', data }))
            .catch((galat: unknown) => {
                if ((galat as { name?: string })?.name === 'AbortError') {
                    return;
                }

                setMuat((m) => ({ status: 'gagal', data: m.data }));

                // Satu percobaan ulang otomatis, selanjutnya lewat tombol.
                if (ulang === 0) {
                    tunggu = window.setTimeout(() => setUlang(1), 3000);
                }
            });

        return () => {
            batal.abort();
            window.clearTimeout(tunggu);
        };
    }, [url, ulang]);

    return { ...muat, coba: () => setUlang((n) => n + 1) };
}

function Lencana({ keputusan }: { keputusan: string }) {
    const s = KEPUTUSAN[keputusanAman(keputusan)];

    return (
        <span
            className="inline-flex items-center gap-2 px-3 py-1.5 text-[0.9375rem] leading-none font-bold"
            style={{ backgroundColor: s.warna, color: s.teks }}
        >
            <span aria-hidden="true" className="text-[1.0625rem]">
                {s.simbol}
            </span>
            {s.label}
        </span>
    );
}

function Nilai({
    judul,
    isi,
    satuan,
}: {
    judul: string;
    isi: string;
    satuan?: string;
}) {
    return (
        <div className="flex flex-col gap-0.5 border border-stone bg-white px-3 py-2">
            <dt className="mm-muted text-[0.75rem] font-semibold tracking-[0.06em] text-ink-muted uppercase">
                {judul}
            </dt>
            <dd className="text-[1.0625rem] font-bold text-navy tabular-nums">
                {isi}
                {satuan && isi !== '-' ? (
                    <span className="ml-1 text-[0.8125rem] font-semibold text-ink-muted">
                        {satuan}
                    </span>
                ) : null}
            </dd>
        </div>
    );
}

function PanelTitik({
    data,
    titik,
    idx,
    onTutup,
}: {
    data: PetaData;
    titik: TitikLaut;
    idx: number;
    onTutup: () => void;
}) {
    const l = titik.langkah[idx];
    const k = l?.kondisi ?? null;
    const waktu = data.langkah[idx];

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-2">
                    <h3 className="font-display text-[1.125rem] leading-tight font-semibold text-navy">
                        {titik.nama}
                    </h3>
                    {l && <Lencana keputusan={l.keputusan} />}
                </div>
                <button
                    type="button"
                    onClick={onTutup}
                    className="grid size-11 shrink-0 place-items-center border border-stone bg-white text-ink hover:border-navy"
                >
                    <X className="size-4" aria-hidden="true" />
                    <span className="sr-only">Tutup detail</span>
                </button>
            </div>

            {l && (
                <>
                    <p className="mm-muted text-[0.875rem] leading-[1.5] text-ink-muted">
                        Kelayakan perjalanan {titik.durasi_jam} jam
                        {l.jendela ? `, ${l.jendela}` : ''}. Penilaian memakai
                        jam terburuk selama perjalanan.
                    </p>

                    <div>
                        <h4 className="mm-muted mb-2 text-[0.8125rem] font-semibold tracking-[0.08em] text-ink-muted uppercase">
                            Kondisi laut pukul {waktu?.jam_wib} WIB
                        </h4>
                        {k ? (
                            <dl className="grid grid-cols-2 gap-2">
                                <Nilai
                                    judul="Gelombang"
                                    isi={angka(k.gelombang_m, 2)}
                                    satuan="m"
                                />
                                <Nilai
                                    judul="Angin"
                                    isi={angka(k.angin_kn)}
                                    satuan="kn"
                                />
                                <Nilai
                                    judul="Hembusan"
                                    isi={angka(k.hembusan_kn)}
                                    satuan="kn"
                                />
                                <Nilai
                                    judul="Arah angin"
                                    isi={k.arah ? `dari ${k.arah}` : '-'}
                                />
                                <Nilai
                                    judul="Suhu udara"
                                    isi={angka(k.suhu_c)}
                                    satuan="°C"
                                />
                                <Nilai
                                    judul="Hujan"
                                    isi={angka(k.hujan_mm)}
                                    satuan="mm/jam"
                                />
                                <Nilai
                                    judul="Kondisi jam ini"
                                    isi={
                                        k.status === 'bahaya'
                                            ? 'Bahaya'
                                            : k.status === 'waspada'
                                              ? 'Waspada'
                                              : 'Baik'
                                    }
                                />
                            </dl>
                        ) : (
                            <p className="text-[0.9375rem] leading-[1.55] text-ink">
                                Data jam ini tidak tersedia. Ini bukan berarti
                                aman.
                            </p>
                        )}
                    </div>

                    {l.faktor.length > 0 && (
                        <div>
                            <h4 className="mm-muted mb-2 text-[0.8125rem] font-semibold tracking-[0.08em] text-ink-muted uppercase">
                                Faktor risiko utama
                            </h4>
                            <ul className="flex flex-col gap-2">
                                {l.faktor.map((f) => (
                                    <li
                                        key={f.nama}
                                        className="flex gap-2.5 text-[0.9375rem] leading-[1.5] text-ink"
                                    >
                                        <TriangleAlert
                                            className={cn(
                                                'mt-0.5 size-4 shrink-0',
                                                f.status === 'bahaya'
                                                    ? 'text-[#9b1c1c]'
                                                    : 'text-[#8a6a12]',
                                            )}
                                            aria-hidden="true"
                                        />
                                        <span>
                                            <strong className="font-semibold">
                                                {f.nama}
                                                {f.status === 'bahaya'
                                                    ? ' (bahaya)'
                                                    : ' (waspada)'}
                                            </strong>
                                            {f.pesan ? `: ${f.pesan}` : ''}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {l.data_kurang.length > 0 && (
                        <p className="border-l-[3px] border-[#8a6a12] bg-[#f3e9c6] px-3 py-2 text-[0.875rem] leading-[1.5] text-[#5c4709]">
                            Data belum lengkap: {l.data_kurang.join(', ')}.
                            Status tidak pernah Layak bila data kurang.
                        </p>
                    )}

                    <div>
                        <h4 className="mm-muted mb-2 text-[0.8125rem] font-semibold tracking-[0.08em] text-ink-muted uppercase">
                            Rekomendasi
                        </h4>
                        <p className="text-[0.9375rem] leading-[1.6] text-ink">
                            {l.ringkasan}
                        </p>
                        <p className="mm-muted mt-2 text-[0.8125rem] leading-[1.5] text-ink-muted">
                            Keputusan akhir tetap pada nakhoda.
                        </p>
                    </div>
                </>
            )}

            <p className="mm-muted border-t border-stone pt-3 text-[0.75rem] leading-[1.5] text-ink-muted">
                Sumber: prakiraan Open-Meteo dan BMKG. Diperbarui{' '}
                {data.diperbarui_label}.
            </p>
        </div>
    );
}

function DaftarTitik({
    data,
    idx,
    onPilih,
}: {
    data: PetaData;
    idx: number;
    onPilih: (kunci: string) => void;
}) {
    return (
        <div className="flex flex-col gap-3">
            <div>
                <h3 className="font-display text-[1.125rem] leading-tight font-semibold text-navy">
                    Pilih daerah tangkap
                </h3>
                <p className="mm-muted mt-1 text-[0.875rem] leading-[1.5] text-ink-muted">
                    Ketuk titik di peta, atau pilih dari daftar ini untuk
                    melihat detail.
                </p>
            </div>
            <ul className="flex flex-col gap-2">
                {data.titik.map((t) => {
                    const s =
                        KEPUTUSAN[keputusanAman(t.langkah[idx]?.keputusan)];

                    return (
                        <li key={t.kunci}>
                            <button
                                type="button"
                                onClick={() => onPilih(t.kunci)}
                                className="flex min-h-12 w-full items-center justify-between gap-3 border border-stone bg-white px-3 py-2 text-left text-[0.9375rem] text-ink hover:border-navy"
                            >
                                <span>{t.nama}</span>
                                <span
                                    className="inline-flex shrink-0 items-center gap-1.5 px-2 py-1 text-[0.8125rem] leading-none font-bold"
                                    style={{
                                        backgroundColor: s.warna,
                                        color: s.teks,
                                    }}
                                >
                                    <span aria-hidden="true">{s.simbol}</span>
                                    {s.label}
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

function Legenda({ lapis }: { lapis: LapisId }) {
    type ItemLegenda = {
        warna: string;
        label: string;
        simbol?: string;
        teks?: string;
    };
    const item: ItemLegenda[] =
        lapis === 'kelayakan'
            ? Object.values(KEPUTUSAN)
            : lapis === 'arah'
              ? []
              : SKALA[lapis].map((k) => ({ warna: k.warna, label: k.label }));
    const info = LAPIS.find((l) => l.id === lapis);

    return (
        <div className="flex flex-col gap-2">
            <p className="text-[0.8125rem] font-semibold text-ink">
                Legenda: {info?.label}
                {info?.satuan ? ` (${info.satuan})` : ''}
            </p>
            {item.length > 0 && (
                <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-[0.8125rem] text-ink">
                    {item.map((i) => (
                        <li key={i.label} className="flex items-center gap-2">
                            <span
                                aria-hidden="true"
                                className="grid size-5 place-items-center border border-black/10 text-[0.6875rem] leading-none font-bold"
                                style={{
                                    backgroundColor: i.warna,
                                    color: i.teks,
                                }}
                            >
                                {i.simbol}
                            </span>
                            {i.label}
                        </li>
                    ))}
                    <li className="flex items-center gap-2">
                        <span
                            aria-hidden="true"
                            className="grid size-5 place-items-center border border-black/10 text-[0.6875rem] leading-none font-bold text-white"
                            style={{
                                backgroundColor:
                                    KEPUTUSAN.tidak_diketahui.warna,
                            }}
                        >
                            ?
                        </span>
                        Tidak ada data
                    </li>
                </ul>
            )}
            <p className="flex items-center gap-2 text-[0.8125rem] text-ink">
                <span
                    aria-hidden="true"
                    className="inline-block h-4 w-6 border border-dashed border-ink-muted bg-wash"
                />
                Di luar area bertanda: laut tidak dinilai (bukan berarti aman)
            </p>
            <p className="mm-muted text-[0.8125rem] leading-[1.5] text-ink-muted">
                {info?.keterangan} Batas area adalah perkiraan tampilan di
                sekitar titik sampel, bukan batas resmi dan bukan jaminan aman.
            </p>
        </div>
    );
}

function WaktuTerbaik({
    data,
    titik,
    idx,
}: {
    data: PetaData;
    titik: TitikLaut;
    idx: number;
}) {
    const l = titik.langkah[idx];
    const nama = (i: number) =>
        `${labelLangkah(data.langkah[i].jam)} (${data.langkah[i].jam_wib})`;
    const layak = titik.langkah
        .map((x, i) => (x.keputusan === 'layak' ? i : -1))
        .filter((i) => i >= 0);
    const berisiko = titik.langkah
        .map((x, i) => (x.keputusan === 'tidak_layak' ? i : -1))
        .filter((i) => i >= 0);
    const hati = titik.langkah
        .map((x, i) => (x.keputusan === 'hati_hati' ? i : -1))
        .filter((i) => i >= 0);

    return (
        <div className="flex flex-col gap-4">
            <h3 className="font-display text-[1.125rem] leading-tight font-semibold text-navy">
                Waktu berangkat, {titik.nama}
            </h3>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="border border-stone bg-white p-3">
                    <p className="mm-muted text-[0.75rem] font-semibold tracking-[0.06em] text-ink-muted uppercase">
                        Waktu berangkat yang lebih baik
                    </p>
                    <p className="mt-1.5 text-[0.9375rem] leading-[1.5] text-ink">
                        {l?.saran?.berangkat_tenang_label ??
                            l?.saran?.berangkat_tanpa_bahaya_label ??
                            (l?.saran?.tidak_ada_jendela_48_jam
                                ? 'Belum ada waktu yang cukup tenang dalam 2 hari ke depan.'
                                : l?.keputusan === 'layak'
                                  ? 'Waktu yang dipilih sudah memenuhi batas. Tetap cek ulang sebelum berangkat.'
                                  : 'Belum bisa ditentukan dari data yang ada.')}
                    </p>
                </div>
                <div className="border border-stone bg-white p-3">
                    <p className="mm-muted text-[0.75rem] font-semibold tracking-[0.06em] text-ink-muted uppercase">
                        Relatif lebih mendukung
                    </p>
                    <p className="mt-1.5 text-[0.9375rem] leading-[1.5] text-ink">
                        {layak.length > 0
                            ? layak.map(nama).join(', ')
                            : hati.length > 0
                              ? `Belum ada yang Layak. Hati-hati pada ${hati.map(nama).join(', ')}.`
                              : 'Belum ada waktu yang Layak dari waktu yang dinilai.'}
                    </p>
                </div>
                <div className="border border-stone bg-white p-3">
                    <p className="mm-muted text-[0.75rem] font-semibold tracking-[0.06em] text-ink-muted uppercase">
                        Risiko meningkat
                    </p>
                    <p className="mt-1.5 text-[0.9375rem] leading-[1.5] text-ink">
                        {berisiko.length > 0
                            ? berisiko.map(nama).join(', ')
                            : 'Tidak ada waktu Tidak layak dari waktu yang dinilai.'}
                    </p>
                </div>
                <div className="border border-stone bg-white p-3">
                    <p className="mm-muted text-[0.75rem] font-semibold tracking-[0.06em] text-ink-muted uppercase">
                        <Anchor
                            className="mr-1.5 inline size-3.5 align-[-2px]"
                            aria-hidden="true"
                        />
                        Pulang sebelum
                    </p>
                    <p className="mt-1.5 text-[0.9375rem] leading-[1.5] text-ink">
                        {l?.saran?.pulang_sebelum_label ??
                            'Tidak ada jam bahaya terdeteksi selama perjalanan.'}
                    </p>
                </div>
            </div>
            <p className="mm-muted text-[0.8125rem] leading-[1.55] text-ink-muted">
                Hanya 8 waktu berangkat yang dinilai (Sekarang sampai +48 jam),
                bukan setiap jam. Ini saran perencanaan, bukan jaminan
                keselamatan.
            </p>
        </div>
    );
}

function TabelData({ data, idx }: { data: PetaData; idx: number }) {
    return (
        <div className="overflow-x-auto border border-stone">
            <table className="w-full min-w-[40rem] border-collapse text-left text-[0.875rem]">
                <caption className="sr-only">
                    Kondisi laut tiap daerah tangkap pada{' '}
                    {data.langkah[idx]?.label}
                </caption>
                <thead className="bg-wash text-ink-muted">
                    <tr>
                        {[
                            'Daerah',
                            'Kelayakan',
                            'Gelombang (m)',
                            'Angin (kn)',
                            'Hembusan (kn)',
                            'Arah angin',
                            'Suhu (°C)',
                            'Hujan (mm/jam)',
                        ].map((h) => (
                            <th
                                key={h}
                                scope="col"
                                className="px-3 py-2.5 font-semibold"
                            >
                                {h}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="divide-y divide-stone tabular-nums">
                    {data.titik.map((t) => {
                        const l = t.langkah[idx];
                        const k = l?.kondisi;

                        return (
                            <tr key={t.kunci}>
                                <th
                                    scope="row"
                                    className="px-3 py-2 font-semibold text-ink"
                                >
                                    {t.nama}
                                </th>
                                <td className="px-3 py-2">
                                    {
                                        KEPUTUSAN[keputusanAman(l?.keputusan)]
                                            .label
                                    }
                                </td>
                                <td className="px-3 py-2">
                                    {angka(k?.gelombang_m, 2)}
                                </td>
                                <td className="px-3 py-2">
                                    {angka(k?.angin_kn)}
                                </td>
                                <td className="px-3 py-2">
                                    {angka(k?.hembusan_kn)}
                                </td>
                                <td className="px-3 py-2">{k?.arah ?? '-'}</td>
                                <td className="px-3 py-2">
                                    {angka(k?.suhu_c)}
                                </td>
                                <td className="px-3 py-2">
                                    {angka(k?.hujan_mm)}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

/** Peta prakiraan kondisi laut interaktif: peta, lapis, timeline, dan panel detail daerah tangkap. */
export function PetaLaut({
    pilihan,
    profil,
    onProfil,
    onCek,
}: {
    pilihan: Keadaan<Pilihan>;
    profil: Profil;
    onProfil: (p: Partial<Profil>) => void;
    onCek: (zona: string, berangkat: string, durasi: number) => void;
}) {
    const { status, data, coba } = usePeta(profil);
    const [idx, setIdx] = useState(0);
    const [lapis, setLapis] = useState<LapisId>('kelayakan');
    const [terpilih, setTerpilih] = useState<string | null>(null);
    const [main, setMain] = useState(false);
    // Di HP panel mulai tertutup supaya batas area di peta tidak tertutup; ketuk judulnya untuk membuka.
    const [panelTerbuka, setPanelTerbuka] = useState(
        () => typeof window === 'undefined' || window.innerWidth >= 1024,
    );
    const [ubinGagal, setUbinGagal] = useState(false);

    const jumlah = data?.langkah.length ?? 0;

    useEffect(() => {
        if (!main || jumlah === 0) {
            return;
        }

        const t = window.setInterval(
            () => setIdx((i) => (i + 1) % jumlah),
            JEDA_PUTAR_MS,
        );

        return () => window.clearInterval(t);
    }, [main, jumlah]);

    const titik = data?.titik.find((t) => t.kunci === terpilih) ?? null;
    const waktu = data?.langkah[idx];
    const jamSetempat = useJamSetempat();
    const perahuDipilih = profil.perahu || pilihan.data?.bawaan.perahu || '';
    const panjangBawaan = pilihan.data?.perahu.find(
        (p) => p.kunci === perahuDipilih,
    )?.panjang_bawaan_m;

    function pilih(kunci: string | null) {
        setTerpilih(kunci);

        if (kunci) {
            setPanelTerbuka(true);
        }
    }

    return (
        <article
            aria-labelledby="peta-laut-title"
            className="flex flex-col gap-6"
        >
            <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
                <div className="flex max-w-[44rem] flex-col gap-3">
                    <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-terra-deep uppercase">
                        Peta prakiraan · sampai 48 jam
                    </p>
                    <h2
                        id="peta-laut-title"
                        className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.12] font-bold tracking-[-0.01em] text-balance text-navy"
                    >
                        Kondisi laut di daerah tangkap
                    </h2>
                    <SandRule />
                    <p className="mm-muted text-[1.0625rem] leading-[1.65] text-ink-muted">
                        Pilih daerah tangkap di peta, lalu geser waktu untuk
                        melihat kelayakan melaut sampai 48 jam ke depan.
                        Dihitung dengan cara yang sama seperti Cek Layak Melaut.
                    </p>
                </div>
                <div className="flex flex-col border border-stone bg-white px-4 py-2.5">
                    <p className="mm-muted text-[0.75rem] font-semibold tracking-[0.08em] text-ink-muted uppercase">
                        Waktu setempat (WIB)
                    </p>
                    <p className="font-display text-[1.75rem] leading-tight font-bold text-navy tabular-nums">
                        {jamSetempat.jam}
                    </p>
                    <p className="mm-muted text-[0.8125rem] text-ink-muted">
                        {jamSetempat.tanggal}
                    </p>
                </div>
            </header>

            <section
                aria-label="Profil perahu"
                className="flex flex-col gap-4 border border-stone bg-white p-4 sm:p-5"
            >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                    <h3 className="font-display text-[1.0625rem] font-bold text-navy">
                        Profil perahu
                    </h3>
                    <p className="mm-muted text-[0.8125rem] text-ink-muted">
                        Mengubah profil menghitung ulang semua daerah.
                    </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-3">
                    <label className="flex flex-col gap-1.5 text-[0.8125rem] font-semibold text-ink-muted">
                        <span className="mm-muted">Jenis perahu</span>
                        <select
                            value={perahuDipilih}
                            disabled={!pilihan.data}
                            onChange={(e) =>
                                onProfil({
                                    perahu: e.target.value,
                                    panjang: '',
                                })
                            }
                            className={pilihClass}
                        >
                            {pilihan.data ? (
                                pilihan.data.perahu.map((p) => (
                                    <option key={p.kunci} value={p.kunci}>
                                        {p.nama}
                                    </option>
                                ))
                            ) : (
                                <option>Memuat…</option>
                            )}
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
                            value={profil.panjang}
                            placeholder={
                                panjangBawaan ? String(panjangBawaan) : ''
                            }
                            onChange={(e) =>
                                onProfil({ panjang: e.target.value })
                            }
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
                            value={profil.durasi}
                            placeholder="sesuai daerah"
                            onChange={(e) =>
                                onProfil({ durasi: e.target.value })
                            }
                            className={pilihClass}
                        />
                    </label>
                </div>
                {data?.perahu && (
                    <dl className="grid grid-cols-3 gap-px border border-stone bg-stone text-[0.8125rem]">
                        {[
                            [
                                'Batas angin BMKG',
                                `${angka(data.perahu.batas_angin_kn)} kn`,
                            ],
                            [
                                'Gelombang bahaya',
                                `${angka(data.perahu.batas_gelombang_m, 2)} m`,
                            ],
                            [
                                'Gelombang waspada',
                                `${angka(data.perahu.waspada_gelombang_m, 2)} m`,
                            ],
                        ].map(([judul, isi]) => (
                            <div key={judul} className="bg-wash px-3 py-2">
                                <dt className="mm-muted text-ink-muted">
                                    {judul}
                                </dt>
                                <dd className="text-[0.9375rem] font-semibold text-ink tabular-nums">
                                    {isi}
                                </dd>
                            </div>
                        ))}
                    </dl>
                )}
            </section>

            <div className="border border-stone bg-white">
                {/* Pemilih lapis */}
                {data && (
                    <div
                        role="group"
                        aria-label="Lapisan peta"
                        className="flex items-center gap-1 overflow-x-auto border-b border-stone bg-white p-2"
                    >
                        <span className="mm-muted mr-2 hidden shrink-0 pl-2 text-[0.75rem] font-semibold tracking-[0.08em] text-ink-muted uppercase sm:block">
                            Tampilkan
                        </span>
                        {LAPIS.map((l) => (
                            <button
                                key={l.id}
                                type="button"
                                aria-pressed={lapis === l.id}
                                onClick={() => setLapis(l.id)}
                                className={cn(
                                    'min-h-10 shrink-0 border px-3.5 text-[0.875rem] font-semibold transition-colors',
                                    lapis === l.id
                                        ? 'border-navy bg-navy text-white'
                                        : 'border-stone bg-white text-ink hover:border-navy',
                                )}
                            >
                                {l.label}
                            </button>
                        ))}
                    </div>
                )}

                {/* Kanvas peta */}
                <div className="relative h-[36rem] overflow-hidden bg-wash lg:h-[40rem]">
                    {data ? (
                        <Suspense
                            fallback={
                                <div className="absolute inset-0 grid place-items-center text-ink-muted">
                                    Memuat peta…
                                </div>
                            }
                        >
                            <PetaLeafletLaut
                                data={data}
                                idx={idx}
                                lapis={lapis}
                                terpilih={terpilih}
                                onPilih={pilih}
                                onGagalMuat={setUbinGagal}
                            />
                        </Suspense>
                    ) : (
                        <div
                            className="absolute inset-0 grid place-items-center p-6 text-center"
                            aria-busy={status === 'memuat'}
                        >
                            {status === 'gagal' ? (
                                <div className="flex max-w-[24rem] flex-col items-center gap-3">
                                    <p
                                        role="alert"
                                        className="text-[1rem] leading-[1.6] text-ink"
                                    >
                                        Peta kondisi laut belum bisa dimuat.
                                        Data tidak tersedia bukan berarti laut
                                        aman. Cek Info BMKG atau tanya perangkat
                                        desa.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={coba}
                                        className="inline-flex min-h-11 items-center gap-2 bg-navy px-5 text-[0.9375rem] font-semibold text-white hover:bg-steel"
                                    >
                                        <RefreshCw
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        Coba lagi
                                    </button>
                                </div>
                            ) : (
                                <p className="flex items-center gap-2 text-ink-muted">
                                    <LoaderCircle
                                        className="size-5 animate-spin"
                                        aria-hidden="true"
                                    />
                                    Memuat prakiraan kondisi laut…
                                </p>
                            )}
                        </div>
                    )}

                    {data && (
                        <>
                            {status === 'memuat' && (
                                <p
                                    role="status"
                                    className="absolute top-3 left-14 z-[500] inline-flex items-center gap-2 border border-stone bg-white px-3 py-1.5 text-[0.8125rem] text-ink shadow-sm"
                                >
                                    <LoaderCircle
                                        className="size-4 animate-spin"
                                        aria-hidden="true"
                                    />
                                    Menghitung ulang…
                                </p>
                            )}

                            {status === 'gagal' && (
                                <p
                                    role="alert"
                                    className="absolute top-3 left-14 z-[500] flex max-w-[22rem] items-center gap-3 border border-[#9b1c1c] bg-[#f4d4d4] px-3 py-2 text-[0.8125rem] text-[#6b1212] shadow-sm"
                                >
                                    <span>
                                        Pembaruan gagal. Yang tampil mungkin
                                        sudah lama.
                                    </span>
                                    <button
                                        type="button"
                                        onClick={coba}
                                        className="shrink-0 font-bold underline"
                                    >
                                        Coba lagi
                                    </button>
                                </p>
                            )}

                            {ubinGagal && (
                                <p className="absolute right-3 bottom-8 z-[500] hidden max-w-[16rem] border border-stone bg-white px-3 py-2 text-[0.75rem] text-ink-muted shadow-sm lg:block">
                                    Peta dasar tidak termuat. Titik dan data
                                    tetap akurat, lihat tabel di bawah.
                                </p>
                            )}

                            {/* Panel melayang (desktop) dan bottom sheet (HP) */}
                            <section
                                aria-label="Detail daerah tangkap"
                                className={cn(
                                    'absolute inset-x-0 bottom-5 z-[600] flex flex-col border-t border-stone bg-white shadow-[0_-4px_16px_rgb(17_44_36/0.18)]',
                                    'lg:inset-x-auto lg:top-3 lg:right-3 lg:bottom-8 lg:w-[22rem] lg:border lg:shadow-md',
                                    panelTerbuka
                                        ? 'max-h-[46%] lg:max-h-none'
                                        : 'max-h-14 lg:max-h-none',
                                )}
                            >
                                <button
                                    type="button"
                                    onClick={() => setPanelTerbuka((b) => !b)}
                                    aria-expanded={panelTerbuka}
                                    className="flex min-h-14 shrink-0 items-center justify-between gap-3 border-b border-stone px-4 text-left text-[0.9375rem] font-semibold text-navy lg:hidden"
                                >
                                    {titik
                                        ? titik.nama
                                        : 'Detail daerah tangkap'}
                                    {panelTerbuka ? (
                                        <ChevronDown
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <ChevronUp
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    )}
                                </button>
                                <div
                                    className={cn(
                                        'min-h-0 flex-1 overflow-y-auto p-4',
                                        !panelTerbuka && 'hidden lg:block',
                                    )}
                                >
                                    {titik ? (
                                        <PanelTitik
                                            data={data}
                                            titik={titik}
                                            idx={idx}
                                            onTutup={() => pilih(null)}
                                        />
                                    ) : (
                                        <DaftarTitik
                                            data={data}
                                            idx={idx}
                                            onPilih={pilih}
                                        />
                                    )}
                                </div>
                                {titik && panelTerbuka && (
                                    <div className="shrink-0 border-t border-stone bg-white p-3">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onCek(
                                                    titik.kunci,
                                                    keInputWaktu(
                                                        data.langkah[idx].waktu,
                                                    ),
                                                    titik.durasi_jam,
                                                )
                                            }
                                            className="inline-flex min-h-12 w-full items-center justify-center gap-2 bg-navy px-5 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-steel"
                                        >
                                            <Ship
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                            Cek perjalanan ke lokasi ini
                                        </button>
                                    </div>
                                )}
                            </section>
                        </>
                    )}
                </div>

                {data && waktu && (
                    <>
                        {/* Timeline */}
                        <div className="flex flex-col gap-3 border-t border-stone bg-wash p-4">
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                <button
                                    type="button"
                                    onClick={() => setMain((m) => !m)}
                                    aria-pressed={main}
                                    className="inline-flex min-h-11 items-center gap-2 bg-navy px-4 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-steel"
                                >
                                    {main ? (
                                        <Pause
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Play
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    )}
                                    {main ? 'Jeda' : 'Putar'}
                                </button>
                                <p className="flex flex-col" aria-live="polite">
                                    <span className="font-display text-[1.125rem] leading-tight font-semibold text-navy">
                                        Berangkat {waktu.label}
                                    </span>
                                    <span className="mm-muted text-[0.8125rem] text-ink-muted">
                                        {jarakWaktu(waktu.jam)}, waktu setempat
                                        (WIB)
                                    </span>
                                </p>
                            </div>
                            <input
                                type="range"
                                min={0}
                                max={jumlah - 1}
                                step={1}
                                value={idx}
                                onChange={(e) => {
                                    setMain(false);
                                    setIdx(Number(e.target.value));
                                }}
                                aria-label="Waktu keberangkatan yang diprakirakan"
                                aria-valuetext={`${labelLangkah(waktu.jam)}, ${waktu.label}`}
                                className="h-8 w-full cursor-pointer accent-navy"
                            />
                            <ol className="grid grid-cols-8 gap-1">
                                {data.langkah.map((w, i) => {
                                    const l = titik?.langkah[i];
                                    const s = l
                                        ? KEPUTUSAN[keputusanAman(l.keputusan)]
                                        : null;

                                    return (
                                        <li key={w.jam}>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setMain(false);
                                                    setIdx(i);
                                                }}
                                                aria-current={
                                                    i === idx
                                                        ? 'step'
                                                        : undefined
                                                }
                                                aria-label={`${labelLangkah(w.jam)}, ${w.label}${s ? `, ${s.label}` : ''}`}
                                                className={cn(
                                                    'flex min-h-14 w-full flex-col items-center justify-center gap-1 border px-0.5 text-[0.75rem] font-semibold transition-colors sm:text-[0.8125rem]',
                                                    i === idx
                                                        ? 'border-navy bg-white text-navy'
                                                        : 'border-transparent text-ink-muted hover:border-stone hover:bg-white',
                                                )}
                                            >
                                                {labelPendek(w.jam)}
                                                {s ? (
                                                    <span
                                                        aria-hidden="true"
                                                        className="grid size-5 place-items-center text-[0.75rem] leading-none font-bold"
                                                        style={{
                                                            backgroundColor:
                                                                s.warna,
                                                            color: s.teks,
                                                        }}
                                                    >
                                                        {s.simbol}
                                                    </span>
                                                ) : (
                                                    <span
                                                        aria-hidden="true"
                                                        className="size-5"
                                                    />
                                                )}
                                            </button>
                                        </li>
                                    );
                                })}
                            </ol>
                            <p className="mm-muted text-[0.8125rem] text-ink-muted">
                                {titik
                                    ? `Kotak berwarna menunjukkan kelayakan ${titik.nama} bila berangkat pada waktu itu.`
                                    : 'Pilih satu titik di peta untuk melihat kelayakannya di setiap waktu.'}
                            </p>
                        </div>

                        <div className="border-t border-stone p-4">
                            <Legenda lapis={lapis} />
                        </div>
                    </>
                )}
            </div>

            {data && waktu && (
                <>
                    {titik ? (
                        <WaktuTerbaik data={data} titik={titik} idx={idx} />
                    ) : null}

                    <p className="border-l-[3px] border-[#8a6a12] bg-[#f3e9c6] px-4 py-3 text-[0.9375rem] leading-[1.6] text-[#5c4709]">
                        {DISCLAIMER}
                    </p>

                    <details className="group border border-stone bg-white">
                        <summary className="flex min-h-12 cursor-pointer items-center px-4 text-[0.9375rem] font-semibold text-navy">
                            Lihat data semua daerah sebagai tabel
                        </summary>
                        <div className="p-4 pt-0">
                            <TabelData data={data} idx={idx} />
                        </div>
                    </details>

                    <details className="group border border-stone bg-white">
                        <summary className="flex min-h-12 cursor-pointer items-center px-4 text-[0.9375rem] font-semibold text-navy">
                            Sumber data dan batas prakiraan
                        </summary>
                        <div className="flex flex-col gap-3 p-4 pt-0 text-[0.9375rem] leading-[1.6] text-ink">
                            <p>
                                Diperbarui {data.diperbarui_label}. Semua angka
                                di peta adalah prakiraan model cuaca, bukan
                                hasil pengukuran di lokasi. Prakiraan pasang
                                surut astronomis tidak ditampilkan di peta ini
                                dan bukan peringatan rob resmi. Lihat status rob
                                di bawah.
                            </p>
                            <p>
                                Model global beresolusi kasar (sekitar 8 km atau
                                lebih), jadi kondisi dekat pantai, muara, dan
                                pulau kecil bisa berbeda dari yang tampil.
                                Setiap titik adalah satu koordinat daerah
                                tangkap, bukan seluruh wilayah di sekitarnya.
                                Koordinat titik masih perkiraan sampai dicek di
                                lapangan.
                            </p>
                            <ul className="flex flex-col gap-1.5">
                                {data.sumber.map((s) => (
                                    <li
                                        key={s.nama}
                                        className="flex flex-wrap gap-x-2"
                                    >
                                        <span>{s.nama}:</span>
                                        <strong className="font-semibold">
                                            {s.status}
                                        </strong>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </details>
                </>
            )}
        </article>
    );
}
