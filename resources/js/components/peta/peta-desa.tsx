import {
    ChevronLeft,
    ChevronRight,
    LocateFixed,
    MapPin,
    TriangleAlert,
    X,
} from 'lucide-react';
import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import {
    Container,
    SampleBadge,
    buttonClass,
} from '@/components/home/primitives';
import { useJson } from '@/components/pesisir/umum';
import { tautanRute } from '@/lib/peta';
import { cn } from '@/lib/utils';
import {
    IKON_KATEGORI,
    jarakM,
    labelJarak,
    pusatZona,
    STATUS,
    type KategoriDesa,
    type Pilihan,
    type StatusZona,
    type TitikDesa,
    type ZonaDesa,
    type ZonaRobData,
    type ZonaTampil,
} from './peta-desa-tipe';

const PetaDesaLeaflet = lazy(() => import('./peta-desa-leaflet'));

const DISCLAIMER =
    'Status zona rob dihitung dari prakiraan muka air laut dan ambang genangan tiap zona. Hujan setempat dan saluran air yang tersumbat belum dihitung per zona. Peta ini tidak menggantikan peringatan dini resmi BMKG dan BPBD Kabupaten Tangerang. Bila air naik, ikuti arahan petugas desa.';

function Penanda({ status }: { status: StatusZona }) {
    const s = STATUS[status];

    return (
        <span className="inline-flex items-center gap-2">
            <svg
                width="22"
                height="14"
                viewBox="0 0 22 14"
                aria-hidden="true"
                className="shrink-0"
            >
                <rect
                    x="1.5"
                    y="1.5"
                    width="19"
                    height="11"
                    fill={s.warna}
                    fillOpacity={s.isi + 0.15}
                    stroke={s.warna}
                    strokeWidth={Math.min(s.tebal, 3)}
                    strokeDasharray={s.garis}
                />
            </svg>
            <span className="font-semibold">{s.label}</span>
        </span>
    );
}

function IkonKategori({
    kunci,
    className,
}: {
    kunci: string;
    className?: string;
}) {
    const Ikon = IKON_KATEGORI[kunci] ?? MapPin;

    return <Ikon className={className} aria-hidden="true" />;
}

/**
 * Peta Desa: titik per kategori (UMKM, wisata, fasilitas umum, ATM, evakuasi, dan lainnya) dan
 * layer Rawan Rob. Warna zona rob dihitung di server dari ambang tiap zona dan prakiraan muka air;
 * zona tanpa ambang atau data yang gagal dibaca tampil abu-abu, tidak pernah hijau.
 */
export function PetaDesa({
    titik,
    zona,
    kategori,
    pusat,
}: {
    titik: TitikDesa[];
    zona: ZonaDesa[];
    kategori: KategoriDesa[];
    pusat: [number, number];
}) {
    const adaIsi = useMemo(
        () => new Set(titik.map((t) => t.category)),
        [titik],
    );
    const kategoriAda = useMemo(
        () => kategori.filter((k) => adaIsi.has(k.key)),
        [kategori, adaIsi],
    );
    const [aktif, setAktif] = useState<Set<string>>(() => new Set(adaIsi));
    const [tampilRob, setTampilRob] = useState(true);
    const [pilihan, setPilihan] = useState<Pilihan | null>(null);
    const [langkah, setLangkah] = useState(0);
    const [pusatkan, setPusatkan] = useState(0);
    const [gagalUbin, setGagalUbin] = useState(false);

    const adaZona = zona.length > 0;
    const rob = useJson<ZonaRobData>(
        tampilRob && adaZona ? '/pesisir/zona-rob' : null,
    );
    const dataRob = rob.status === 'siap' ? rob.data : null;
    const puncak = dataRob?.puncak ?? [];
    const langkahAman = Math.min(langkah, Math.max(0, puncak.length - 1));
    const sekarang = puncak[langkahAman] ?? null;

    useEffect(() => {
        if (langkah !== langkahAman) {
            setLangkah(langkahAman);
        }
    }, [langkah, langkahAman]);

    const statusZona = (id: number): StatusZona => {
        const z = dataRob?.zona.find((x) => x.id === id);

        return dataRob?.tersedia && z
            ? (z.status[langkahAman] ?? 'belum_dinilai')
            : 'belum_dinilai';
    };

    const zonaTampil: ZonaTampil[] = useMemo(
        () =>
            tampilRob
                ? zona.map((z) => ({
                      ...z,
                      status: (dataRob?.tersedia
                          ? (dataRob.zona.find((x) => x.id === z.id)?.status[
                                langkahAman
                            ] ?? 'belum_dinilai')
                          : 'belum_dinilai') as StatusZona,
                  }))
                : [],
        [tampilRob, zona, dataRob, langkahAman],
    );
    const titikTampil = useMemo(
        () => titik.filter((t) => aktif.has(t.category)),
        [titik, aktif],
    );

    const evakuasi = useMemo(
        () => titik.filter((t) => t.category === 'evakuasi'),
        [titik],
    );

    function ubah(kunci: string) {
        setAktif((lama) => {
            const baru = new Set(lama);

            if (baru.has(kunci)) {
                baru.delete(kunci);
            } else {
                baru.add(kunci);
            }

            return baru;
        });
        setPilihan((p) =>
            p?.jenis === 'titik' &&
            titik.find((t) => t.id === p.id)?.category === kunci
                ? null
                : p,
        );
    }

    const titikDipilih =
        pilihan?.jenis === 'titik'
            ? (titik.find((t) => t.id === pilihan.id) ?? null)
            : null;
    const zonaDipilih =
        pilihan?.jenis === 'zona'
            ? (zonaTampil.find((z) => z.id === pilihan.id) ?? null)
            : null;
    const rincianZona =
        zonaDipilih && dataRob?.tersedia
            ? dataRob.zona.find((x) => x.id === zonaDipilih.id)
            : undefined;

    const terdekat = useMemo(() => {
        if (!zonaDipilih) {
            return [];
        }

        const c = pusatZona(zonaDipilih.polygon);

        return evakuasi
            .map((t) => ({ t, m: jarakM(c, [t.lat, t.lng]) }))
            .sort((a, b) => a.m - b.m)
            .slice(0, 2);
    }, [zonaDipilih, evakuasi]);

    const adaSampel =
        titik.some((t) => t.isSample) || zona.some((z) => z.isSample);
    const kosong = titik.length === 0 && zona.length === 0;
    const adaBahaya = zonaTampil.some((z) => z.status === 'bahaya');

    return (
        <section
            aria-label="Peta Desa"
            className="relative overflow-hidden pb-10 sm:pb-14"
        >
            <Container className="relative">
                {adaSampel && (
                    <div className="mb-4 flex flex-wrap items-center gap-3 border border-stone bg-white px-4 py-3 text-[0.9375rem] leading-snug text-ink">
                        <SampleBadge />
                        <p className="mm-muted min-w-0 flex-1 basis-72 text-ink-muted">
                            Sebagian titik dan zona di peta ini masih Data
                            Contoh. Lokasi dan ambangnya belum berasal dari data
                            lapangan Pemerintah Desa.
                        </p>
                    </div>
                )}

                <div className="border border-stone bg-white">
                    <div
                        role="group"
                        aria-label="Pilih isi peta"
                        className="flex flex-wrap items-center gap-2 border-b border-stone p-3"
                    >
                        {adaZona && (
                            <>
                                <button
                                    type="button"
                                    aria-pressed={tampilRob}
                                    onClick={() => setTampilRob((v) => !v)}
                                    className={cn(
                                        'inline-flex min-h-11 items-center gap-2 border-[1.5px] px-3 text-[0.9375rem] font-semibold transition-colors',
                                        tampilRob
                                            ? 'border-[#9b1c1c] bg-[#9b1c1c] text-white'
                                            : 'border-stone bg-white text-ink hover:border-steel',
                                    )}
                                >
                                    <TriangleAlert
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    Rawan rob
                                </button>
                                <span
                                    aria-hidden="true"
                                    className="mx-1 hidden h-6 w-px bg-stone sm:block"
                                />
                            </>
                        )}
                        {kategoriAda.map((k) => {
                            const hidup = aktif.has(k.key);
                            const jumlah = titik.filter(
                                (t) => t.category === k.key,
                            ).length;

                            return (
                                <button
                                    key={k.key}
                                    type="button"
                                    aria-pressed={hidup}
                                    onClick={() => ubah(k.key)}
                                    className={cn(
                                        'inline-flex min-h-11 items-center gap-2 border-[1.5px] px-3 text-[0.9375rem] font-medium transition-colors',
                                        hidup
                                            ? 'border-navy bg-navy text-white'
                                            : 'border-stone bg-white text-ink hover:border-steel',
                                    )}
                                >
                                    <IkonKategori
                                        kunci={k.key}
                                        className="size-4"
                                    />
                                    {k.label}
                                    <span
                                        className={cn(
                                            'text-[0.8125rem] tabular-nums',
                                            hidup
                                                ? 'text-white/80'
                                                : 'text-ink-muted',
                                        )}
                                    >
                                        {jumlah}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    <div className="relative h-[34rem] bg-stone lg:h-[40rem]">
                        <Suspense
                            fallback={
                                <div className="flex h-full items-center justify-center text-[0.9375rem] text-ink-muted">
                                    Memuat peta...
                                </div>
                            }
                        >
                            <PetaDesaLeaflet
                                titik={titikTampil}
                                zona={zonaTampil}
                                pilihan={pilihan}
                                onPilih={setPilihan}
                                pusat={pusat}
                                pusatkan={pusatkan}
                                onGagalMuat={setGagalUbin}
                            />
                        </Suspense>

                        <button
                            type="button"
                            onClick={() => setPusatkan((n) => n + 1)}
                            className="absolute top-3 right-3 z-[500] inline-flex min-h-11 items-center gap-2 border border-stone bg-white px-3 text-[0.875rem] font-medium text-navy shadow-sm hover:border-steel"
                        >
                            <LocateFixed
                                className="size-4"
                                aria-hidden="true"
                            />
                            Tampilkan semua
                        </button>

                        {gagalUbin && (
                            <p
                                role="status"
                                className="absolute top-3 left-3 z-[500] max-w-[20rem] bg-white px-3 py-2 text-[0.8125rem] leading-snug text-ink shadow-sm"
                            >
                                Gambar peta belum bisa dimuat. Periksa koneksi
                                internet. Titik dan zona tetap bisa dipilih dari
                                daftar di bawah.
                            </p>
                        )}

                        {kosong && (
                            <p className="absolute inset-x-3 top-16 z-[500] bg-white px-4 py-3 text-[0.9375rem] leading-snug text-ink shadow-sm sm:right-auto sm:max-w-[26rem]">
                                Titik dan zona di peta ini sedang disiapkan oleh
                                Pemerintah Desa.
                            </p>
                        )}

                        {(titikDipilih || zonaDipilih) && (
                            <div className="absolute inset-x-3 bottom-3 z-[500] max-h-[55%] overflow-y-auto border border-stone bg-white p-4 text-ink shadow-md sm:inset-x-auto sm:bottom-4 sm:left-4 sm:w-[23rem]">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <p className="font-display text-[1.125rem] leading-tight font-bold text-navy">
                                            {titikDipilih?.name ??
                                                zonaDipilih?.name}
                                        </p>
                                        <p className="mm-muted mt-1 text-[0.875rem] text-ink-muted">
                                            {titikDipilih
                                                ? titikDipilih.categoryLabel
                                                : 'Zona rawan rob'}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setPilihan(null)}
                                        className="-mt-1 -mr-1 inline-flex size-11 shrink-0 items-center justify-center text-ink-muted hover:text-navy"
                                    >
                                        <X
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                        <span className="sr-only">
                                            Tutup keterangan
                                        </span>
                                    </button>
                                </div>

                                {titikDipilih && (
                                    <div className="mt-3 flex flex-col gap-2 text-[0.9375rem] leading-snug">
                                        {titikDipilih.note && (
                                            <p>{titikDipilih.note}</p>
                                        )}
                                        {titikDipilih.address && (
                                            <p className="mm-muted text-ink-muted">
                                                {titikDipilih.address}
                                            </p>
                                        )}
                                        {titikDipilih.hours && (
                                            <p className="mm-muted text-ink-muted">
                                                Jam: {titikDipilih.hours}
                                            </p>
                                        )}
                                        {titikDipilih.isSample && (
                                            <SampleBadge className="self-start" />
                                        )}
                                        <a
                                            href={
                                                tautanRute(titikDipilih) ??
                                                undefined
                                            }
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={cn(
                                                buttonClass(
                                                    'outline',
                                                    'min-h-11 self-start px-4',
                                                ),
                                            )}
                                        >
                                            Rute di Google Maps
                                            <span className="sr-only">
                                                {' '}
                                                ke {titikDipilih.name} (membuka
                                                tab baru)
                                            </span>
                                        </a>
                                    </div>
                                )}

                                {zonaDipilih && (
                                    <div className="mt-3 flex flex-col gap-2 text-[0.9375rem] leading-snug">
                                        <p className="text-[1rem]">
                                            <Penanda
                                                status={zonaDipilih.status}
                                            />
                                        </p>
                                        {sekarang && (
                                            <p className="mm-muted text-[0.875rem] text-ink-muted">
                                                Pada puncak pasang{' '}
                                                {sekarang.label_waktu}
                                            </p>
                                        )}
                                        <p>
                                            {rincianZona?.alasan[langkahAman] ??
                                                STATUS[zonaDipilih.status].arti}
                                        </p>
                                        {zonaDipilih.note && (
                                            <p className="mm-muted text-ink-muted">
                                                {zonaDipilih.note}
                                            </p>
                                        )}
                                        {zonaDipilih.basis && (
                                            <p className="mm-muted text-[0.875rem] text-ink-muted">
                                                Dasar ambang:{' '}
                                                {zonaDipilih.basis}
                                            </p>
                                        )}
                                        {zonaDipilih.status !== 'aman' &&
                                            terdekat.length > 0 && (
                                                <div className="border-t border-stone pt-2">
                                                    <p className="text-[0.875rem] font-semibold text-navy">
                                                        Titik evakuasi terdekat
                                                        (jarak lurus)
                                                    </p>
                                                    <ul className="mt-1 flex flex-col">
                                                        {terdekat.map(
                                                            ({ t, m }) => (
                                                                <li key={t.id}>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            setPilihan(
                                                                                {
                                                                                    jenis: 'titik',
                                                                                    id: t.id,
                                                                                },
                                                                            )
                                                                        }
                                                                        className="min-h-11 text-left underline underline-offset-4 hover:text-navy"
                                                                    >
                                                                        {t.name}{' '}
                                                                        ·{' '}
                                                                        {labelJarak(
                                                                            m,
                                                                        )}
                                                                    </button>
                                                                </li>
                                                            ),
                                                        )}
                                                    </ul>
                                                </div>
                                            )}
                                        {zonaDipilih.isSample && (
                                            <SampleBadge className="self-start" />
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {tampilRob && adaZona && (
                        <div className="border-t border-stone p-4 sm:p-5">
                            {rob.status === 'memuat' && (
                                <p
                                    role="status"
                                    className="text-[0.9375rem] text-ink-muted"
                                >
                                    Memuat prakiraan rob...
                                </p>
                            )}
                            {rob.status === 'gagal' && (
                                <p
                                    role="alert"
                                    className="text-[0.9375rem] text-ink"
                                >
                                    Prakiraan rob belum bisa dimuat, jadi semua
                                    zona ditampilkan abu-abu (belum dinilai).
                                    Zona abu-abu tidak berarti aman. Pantau
                                    informasi resmi BMKG dan BPBD.
                                </p>
                            )}
                            {dataRob && !dataRob.tersedia && (
                                <p
                                    role="alert"
                                    className="text-[0.9375rem] text-ink"
                                >
                                    Data muka air laut belum terbaca, jadi zona
                                    belum bisa dinilai. Zona abu-abu tidak
                                    berarti aman.
                                </p>
                            )}
                            {dataRob?.tersedia && sekarang && (
                                <div className="grid gap-4 lg:grid-cols-12 lg:items-center lg:gap-x-8">
                                    <div className="lg:col-span-7">
                                        <div className="flex items-center justify-between gap-3">
                                            <label
                                                htmlFor="puncak-rob"
                                                className="text-[0.8125rem] font-semibold tracking-[0.1em] text-steel uppercase"
                                            >
                                                Puncak pasang
                                            </label>
                                            <div className="flex items-center gap-1">
                                                <button
                                                    type="button"
                                                    disabled={langkahAman === 0}
                                                    onClick={() =>
                                                        setLangkah(
                                                            langkahAman - 1,
                                                        )
                                                    }
                                                    className="inline-flex size-11 items-center justify-center border border-stone text-navy hover:border-steel disabled:opacity-40"
                                                >
                                                    <ChevronLeft
                                                        className="size-5"
                                                        aria-hidden="true"
                                                    />
                                                    <span className="sr-only">
                                                        Puncak sebelumnya
                                                    </span>
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={
                                                        langkahAman >=
                                                        puncak.length - 1
                                                    }
                                                    onClick={() =>
                                                        setLangkah(
                                                            langkahAman + 1,
                                                        )
                                                    }
                                                    className="inline-flex size-11 items-center justify-center border border-stone text-navy hover:border-steel disabled:opacity-40"
                                                >
                                                    <ChevronRight
                                                        className="size-5"
                                                        aria-hidden="true"
                                                    />
                                                    <span className="sr-only">
                                                        Puncak berikutnya
                                                    </span>
                                                </button>
                                            </div>
                                        </div>
                                        <input
                                            id="puncak-rob"
                                            type="range"
                                            min={0}
                                            max={Math.max(0, puncak.length - 1)}
                                            step={1}
                                            value={langkahAman}
                                            onChange={(e) =>
                                                setLangkah(
                                                    Number(e.target.value),
                                                )
                                            }
                                            aria-valuetext={`${sekarang.label_waktu}, muka air total ${sekarang.muka_air_total_m} meter`}
                                            className="mt-1 h-11 w-full accent-[#244638]"
                                        />
                                        <p className="font-display text-[1.125rem] leading-snug font-bold text-navy">
                                            {sekarang.label_waktu}
                                        </p>
                                        <p className="mm-muted text-[0.9375rem] text-ink-muted">
                                            Muka air total{' '}
                                            {String(
                                                sekarang.muka_air_total_m,
                                            ).replace('.', ',')}{' '}
                                            m · status desa{' '}
                                            {sekarang.label_desa}
                                        </p>
                                    </div>
                                    <p className="mm-muted text-[0.9375rem] leading-[1.6] text-ink-muted lg:col-span-5">
                                        {dataRob.desa.ringkasan}{' '}
                                        <a
                                            href="/info-pesisir"
                                            className="font-semibold text-navy underline underline-offset-4"
                                        >
                                            Rincian rob di Info Pesisir
                                        </a>
                                    </p>
                                </div>
                            )}
                            {adaBahaya && (
                                <p
                                    role="status"
                                    className="mt-3 border-l-4 border-[#b3261e] bg-[#fbeceb] px-3 py-2 text-[0.9375rem] leading-snug text-ink"
                                >
                                    Ada zona berstatus Bahaya pada waktu ini.
                                    Pilih zonanya untuk melihat titik evakuasi
                                    terdekat.
                                </p>
                            )}
                            <ul
                                aria-label="Arti warna zona rob"
                                className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[0.875rem] text-ink"
                            >
                                {(
                                    [
                                        'aman',
                                        'hati_hati',
                                        'bahaya',
                                        'belum_dinilai',
                                    ] as StatusZona[]
                                ).map((s) => (
                                    <li key={s}>
                                        <Penanda status={s} />
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                <p className="mm-muted mt-4 max-w-[60rem] text-[0.875rem] leading-[1.6] text-ink-muted">
                    {DISCLAIMER}
                </p>

                {adaZona && (
                    <div className="mt-8">
                        <h2 className="font-display text-[1.375rem] leading-tight font-bold text-navy">
                            Daftar zona rawan rob
                        </h2>
                        <div className="mt-3 overflow-x-auto border border-stone bg-white">
                            <table className="w-full min-w-[28rem] text-left text-[0.9375rem]">
                                <caption className="sr-only">
                                    Status tiap zona
                                    {sekarang
                                        ? ` pada puncak pasang ${sekarang.label_waktu}`
                                        : ''}
                                </caption>
                                <thead>
                                    <tr className="border-b border-stone bg-wash text-[0.8125rem] tracking-[0.06em] text-steel uppercase">
                                        <th scope="col" className="px-4 py-3">
                                            Zona
                                        </th>
                                        <th scope="col" className="px-4 py-3">
                                            Status
                                        </th>
                                        <th scope="col" className="px-4 py-3">
                                            Ambang genangan
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {zona.map((z) => (
                                        <tr
                                            key={z.id}
                                            className="border-b border-stone last:border-0"
                                        >
                                            <th
                                                scope="row"
                                                className="px-4 py-2 font-medium"
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setPilihan({
                                                            jenis: 'zona',
                                                            id: z.id,
                                                        })
                                                    }
                                                    className="min-h-11 text-left underline underline-offset-4 hover:text-navy"
                                                >
                                                    {z.name}
                                                </button>
                                                {z.isSample && (
                                                    <span className="mm-muted ml-2 text-[0.8125rem] text-ink-muted">
                                                        Data Contoh
                                                    </span>
                                                )}
                                            </th>
                                            <td className="px-4 py-2">
                                                <Penanda
                                                    status={
                                                        tampilRob
                                                            ? statusZona(z.id)
                                                            : 'belum_dinilai'
                                                    }
                                                />
                                            </td>
                                            <td className="mm-muted px-4 py-2 text-ink-muted">
                                                {z.threshold === null
                                                    ? 'Belum diisi'
                                                    : `${String(z.threshold).replace('.', ',')} m`}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {titik.length > 0 && (
                    <div className="mt-8">
                        <h2 className="font-display text-[1.375rem] leading-tight font-bold text-navy">
                            Daftar tempat
                        </h2>
                        <div className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {kategoriAda.map((k) => (
                                <section
                                    key={k.key}
                                    aria-label={k.label}
                                    className="border border-stone bg-white p-4"
                                >
                                    <h3 className="flex items-center gap-2 font-display text-[1.0625rem] font-bold text-navy">
                                        <IkonKategori
                                            kunci={k.key}
                                            className="size-4"
                                        />
                                        {k.label}
                                    </h3>
                                    <ul className="mt-2 flex flex-col">
                                        {titik
                                            .filter((t) => t.category === k.key)
                                            .map((t) => (
                                                <li key={t.id}>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setAktif((lama) =>
                                                                new Set(
                                                                    lama,
                                                                ).add(k.key),
                                                            );
                                                            setPilihan({
                                                                jenis: 'titik',
                                                                id: t.id,
                                                            });
                                                            document
                                                                .getElementById(
                                                                    'peta-desa-atas',
                                                                )
                                                                ?.scrollIntoView(
                                                                    {
                                                                        behavior:
                                                                            'smooth',
                                                                        block: 'start',
                                                                    },
                                                                );
                                                        }}
                                                        className="min-h-11 w-full text-left text-[0.9375rem] underline-offset-4 hover:underline"
                                                    >
                                                        {t.name}
                                                        {t.isSample && (
                                                            <span className="mm-muted ml-2 text-[0.8125rem] text-ink-muted">
                                                                Data Contoh
                                                            </span>
                                                        )}
                                                    </button>
                                                </li>
                                            ))}
                                    </ul>
                                </section>
                            ))}
                        </div>
                    </div>
                )}
            </Container>
        </section>
    );
}
