import { ArrowRight, CircleCheck, Clock } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { pages } from '@/data/homepage';
import { DialogKegiatan, KartuKegiatan, type KegiatanDesa } from './kegiatan';
import { ArusTengah, CoastOrnament, SandRule } from './ornaments';
import {
    AppLink,
    buttonClass,
    Container,
    Reveal,
    SampleBadge,
} from './primitives';

type Status = 'berjalan' | 'selesai';

export type PembangunanBeranda = Record<Status, KegiatanDesa[]>;
export type JumlahPembangunan = Record<Status, number>;

const TAB: { id: Status; label: string; kosong: string; Icon: typeof Clock }[] =
    [
        {
            id: 'berjalan',
            label: 'Sedang berjalan',
            kosong: 'Belum ada pembangunan yang sedang berjalan.',
            Icon: Clock,
        },
        {
            id: 'selesai',
            label: 'Sudah selesai',
            kosong: 'Belum ada pembangunan yang tercatat selesai.',
            Icon: CircleCheck,
        },
    ];

/** Transparansi pembangunan desa di Beranda: yang sedang berjalan dan yang sudah selesai, dengan bukti foto. */
export function TransparencyPreview({
    pembangunan,
    jumlah,
}: {
    pembangunan: PembangunanBeranda;
    jumlah: JumlahPembangunan;
}) {
    const [status, setStatus] = useState<Status>(
        pembangunan.berjalan.length > 0 || pembangunan.selesai.length === 0
            ? 'berjalan'
            : 'selesai',
    );
    const [dibuka, setDibuka] = useState<KegiatanDesa | null>(null);
    const tampil = pembangunan[status];
    const tab = TAB.find((t) => t.id === status) ?? TAB[0];
    const adaSampel = [...pembangunan.berjalan, ...pembangunan.selesai].some(
        (k) => k.isSample,
    );

    return (
        <section
            id="pembangunan"
            aria-labelledby="transparansi-title"
            className="relative overflow-hidden border-t border-stone py-10 sm:py-14"
        >
            <CoastOrnament shape={3} corner="bottom-left" />
            <ArusTengah variant={1} />
            <Container className="relative flex flex-col gap-8">
                <Reveal className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
                    <div className="flex max-w-[40rem] flex-col gap-3">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-terra-deep uppercase">
                                Transparansi
                            </p>
                            {adaSampel && <SampleBadge />}
                        </div>
                        <h2
                            id="transparansi-title"
                            className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.12] font-bold tracking-[-0.01em] text-balance text-navy"
                        >
                            Transparansi Pembangunan
                        </h2>
                        <SandRule />
                        <p className="mm-muted text-[1.0625rem] leading-[1.65] text-ink-muted">
                            Pembangunan desa yang sedang berjalan dan yang sudah
                            selesai, lengkap dengan anggaran, realisasi, dan
                            foto buktinya.
                        </p>
                    </div>
                    <AppLink
                        href={pages.transparansi}
                        className={buttonClass('primary')}
                    >
                        Lihat semua dan APBDes
                        <ArrowRight className="size-4" aria-hidden="true" />
                    </AppLink>
                </Reveal>

                <div
                    role="group"
                    aria-label="Saring pembangunan menurut status"
                    className="flex flex-wrap gap-2"
                >
                    {TAB.map(({ id, label, Icon }) => (
                        <button
                            key={id}
                            type="button"
                            aria-pressed={status === id}
                            onClick={() => setStatus(id)}
                            className={cn(
                                'inline-flex min-h-10 items-center gap-2 rounded-none border-[1.5px] px-4 text-[0.875rem] transition-colors duration-200',
                                status === id
                                    ? 'border-navy bg-navy font-semibold text-white'
                                    : 'border-stone bg-white font-medium text-ink hover:border-navy',
                            )}
                        >
                            <Icon className="size-4" aria-hidden="true" />
                            {label}
                            <span className="tabular-nums">({jumlah[id]})</span>
                        </button>
                    ))}
                </div>

                {tampil.length > 0 ? (
                    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {tampil.map((k, i) => (
                            <Reveal
                                as="li"
                                key={k.id}
                                delay={i * 60}
                                className="flex"
                            >
                                <KartuKegiatan
                                    kegiatan={k}
                                    onBuka={() => setDibuka(k)}
                                />
                            </Reveal>
                        ))}
                    </ul>
                ) : (
                    <p className="mm-muted border border-dashed border-stone p-8 text-center text-ink-muted">
                        {tab.kosong}
                    </p>
                )}

                <p className="mm-muted text-[0.875rem] text-ink-muted">
                    Menampilkan {tampil.length} dari {jumlah[status]}{' '}
                    pembangunan {status === 'berjalan' ? 'berjalan' : 'selesai'}
                    . Buka kartunya untuk melihat rincian dan foto bukti.
                </p>
            </Container>

            <DialogKegiatan dibuka={dibuka} onTutup={() => setDibuka(null)} />
        </section>
    );
}
