import { Waves } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
    KartuKosong,
    Lencana,
    TINGKAT,
    useJson,
    WARNA,
    type Prospek,
    type Rob,
} from './umum';

const hariPendek = new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Jakarta',
});

function tanggalLabel(tanggal: string) {
    const d = new Date(`${tanggal}T12:00:00+07:00`);

    return Number.isNaN(d.getTime()) ? tanggal : hariPendek.format(d);
}

function Prospek30Hari() {
    const { status, data } = useJson<Prospek>('/pesisir/rob/prospek');

    if (status !== 'siap' || !data || !data.tersedia || !data.hari?.length) {
        return null;
    }

    const nilai = data.hari.map((h) => h.perkiraan_m ?? 0);
    const tertinggi = Math.max(...nilai, 0.1);

    return (
        <div className="flex flex-col gap-3">
            <div>
                <h3 className="font-display text-[1.125rem] font-semibold text-navy">
                    Prospek pasang tinggi, {data.hari.length} hari
                </h3>
                <p className="mm-muted mt-1 text-[0.875rem] leading-[1.55] text-ink-muted">
                    Perkiraan dari gaya tarik bulan dan matahari. Cuaca dan
                    tekanan udara belum masuk hitungan, jadi pakai untuk
                    persiapan, bukan untuk peringatan.
                </p>
            </div>
            <ul
                className="flex h-32 items-end gap-[3px] border-b border-stone"
                aria-label="Perkiraan tinggi pasang puncak per hari"
            >
                {data.hari.map((h) => {
                    const kunci = TINGKAT[h.level] ?? 'netral';
                    const tinggi = Math.max(
                        6,
                        ((h.perkiraan_m ?? 0) / tertinggi) * 100,
                    );

                    return (
                        <li
                            key={h.tanggal}
                            className="flex h-full min-w-0 flex-1 items-end"
                            title={`${tanggalLabel(h.tanggal)}${h.puncak ? `, puncak ${h.puncak} WIB` : ''}${h.perkiraan_m !== null ? `, ${h.perkiraan_m.toFixed(2)} m` : ''}, ${h.level}`}
                        >
                            <span
                                className={cn(
                                    'block w-full border-t-2',
                                    kunci === 'baik'
                                        ? 'border-navy bg-navy/70'
                                        : kunci === 'waspada'
                                          ? 'border-[#8a6a12] bg-[#c9a227]'
                                          : 'border-[#9b1c1c] bg-[#b42323]',
                                )}
                                style={{ height: `${tinggi}%` }}
                            />
                        </li>
                    );
                })}
            </ul>
            <p className="mm-muted flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem] text-ink-muted">
                <span>
                    <span className="mr-1.5 inline-block size-2 bg-navy/70" />
                    aman
                </span>
                <span>
                    <span className="mr-1.5 inline-block size-2 bg-[#c9a227]" />
                    waspada
                </span>
                <span>
                    <span className="mr-1.5 inline-block size-2 bg-[#b42323]" />
                    siaga atau awas
                </span>
                <span className="ml-auto">
                    {tanggalLabel(data.hari[0].tanggal)} sampai{' '}
                    {tanggalLabel(data.hari[data.hari.length - 1].tanggal)}
                </span>
            </p>
        </div>
    );
}

/** Status banjir rob lengkap: ringkasan, semua puncak pasang, tindakan, dan prospek. */
export function RobLengkap() {
    const { status, data } = useJson<Rob>('/pesisir/rob');

    return (
        <article
            aria-labelledby="rob-lengkap-title"
            className="flex flex-col gap-6 border border-stone bg-white p-5 sm:p-7"
        >
            <header className="flex items-center gap-3">
                <Waves className="size-5 text-steel" aria-hidden="true" />
                <h2
                    id="rob-lengkap-title"
                    className="font-display text-[1.375rem] leading-tight font-semibold text-navy"
                >
                    Banjir rob, 7 hari ke depan
                </h2>
            </header>

            {status !== 'siap' || !data ? (
                <KartuKosong
                    keadaan={status === 'memuat' ? 'memuat' : 'gagal'}
                    judulGagal="Status rob belum bisa dimuat."
                />
            ) : (
                <>
                    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
                        <div className="flex flex-col gap-4">
                            <div>
                                <Lencana
                                    nilai={data.status}
                                    label={data.label}
                                />
                            </div>
                            <p className="text-[1.0625rem] leading-[1.65] text-ink">
                                {data.ringkasan}
                            </p>

                            {data.tindakan.length > 0 && (
                                <div>
                                    <h3 className="mm-muted mb-2 text-[0.8125rem] font-semibold tracking-[0.08em] text-ink-muted uppercase">
                                        Yang perlu dilakukan
                                    </h3>
                                    <ul className="flex flex-col gap-2">
                                        {data.tindakan.map((t) => (
                                            <li
                                                key={t}
                                                className="flex gap-2.5 text-[0.9375rem] leading-[1.55] text-ink"
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className="mt-[0.6em] size-1.5 shrink-0 bg-steel"
                                                />
                                                {t}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>

                        <div>
                            <h3 className="mm-muted mb-2 text-[0.8125rem] font-semibold tracking-[0.08em] text-ink-muted uppercase">
                                Puncak pasang
                            </h3>
                            {data.puncak.length === 0 ? (
                                <p className="mm-muted text-[0.9375rem] text-ink-muted">
                                    Tidak ada puncak pasang yang perlu
                                    diwaspadai dalam 7 hari ke depan.
                                </p>
                            ) : (
                                <ul className="divide-y divide-stone border-y border-stone">
                                    {data.puncak.map((p) => {
                                        const kunci =
                                            TINGKAT[p.level] ?? 'netral';

                                        return (
                                            <li
                                                key={p.label_waktu}
                                                className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-3"
                                            >
                                                <span className="text-[0.9375rem] text-ink">
                                                    {p.label_waktu}
                                                </span>
                                                <span className="flex items-center gap-3 text-[0.9375rem]">
                                                    <span className="font-semibold text-navy tabular-nums">
                                                        {p.muka_air_total_m.toFixed(
                                                            2,
                                                        )}{' '}
                                                        m
                                                    </span>
                                                    {p.perkiraan_genangan_m !==
                                                        null &&
                                                        p.perkiraan_genangan_m >
                                                            0 && (
                                                            <span className="mm-muted text-ink-muted tabular-nums">
                                                                genangan ±
                                                                {Math.round(
                                                                    p.perkiraan_genangan_m *
                                                                        100,
                                                                )}{' '}
                                                                cm
                                                            </span>
                                                        )}
                                                    <span
                                                        className={cn(
                                                            'border-[1.5px] px-2 py-1 text-[0.75rem] leading-none font-semibold',
                                                            WARNA[kunci],
                                                        )}
                                                    >
                                                        {p.label}
                                                    </span>
                                                </span>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
                    </div>

                    <Prospek30Hari />

                    <div className="border-t border-stone pt-4">
                        <p className="mm-muted text-[0.8125rem] leading-[1.6] text-ink-muted">
                            Keyakinan {data.keyakinan}.{' '}
                            {data.mode === 'terkalibrasi'
                                ? 'Memakai ambang rob desa yang diatur admin.'
                                : 'Ambang rob desa belum diisi, jadi status ini perbandingan dengan pasang 3 bulan terakhir, bukan tinggi genangan sebenarnya.'}
                            {data.diperbarui
                                ? ` Diperbarui ${data.diperbarui}.`
                                : ''}
                        </p>
                    </div>
                </>
            )}
        </article>
    );
}
