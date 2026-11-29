import {
    CalendarClock,
    Camera,
    CircleCheck,
    Clock,
    MapPin,
} from 'lucide-react';
import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import type { ImageKey } from '@/data/homepage';
import { cn } from '@/lib/utils';
import { percent, ProgressBar } from './budget';
import { Photo } from './photo';
import { Container, formatRupiah, SampleBadge } from './primitives';

export type FotoDokumentasi = {
    id: number;
    stage: 'sebelum' | 'proses' | 'sesudah';
    src: string | null;
    imageKey: ImageKey | null;
    caption: string | null;
    date: string | null;
};

export type KegiatanDesa = {
    id: number;
    title: string;
    field: string;
    place: string | null;
    description: string | null;
    fundSource: string | null;
    budget: number;
    spent: number;
    status: 'direncanakan' | 'berjalan' | 'selesai';
    start: string | null;
    end: string | null;
    isSample: boolean;
    photos: FotoDokumentasi[];
};

const STATUS = {
    direncanakan: {
        label: 'Direncanakan',
        className: 'bg-white text-ink ring-1 ring-sky',
        Icon: CalendarClock,
    },
    berjalan: {
        label: 'Berjalan',
        className: 'bg-status-amber-soft text-status-amber-ink',
        Icon: Clock,
    },
    selesai: {
        label: 'Selesai',
        className: 'bg-status-green-soft text-status-green-ink',
        Icon: CircleCheck,
    },
} as const;

const TAHAP = {
    sebelum: 'Sebelum',
    proses: 'Saat pengerjaan',
    sesudah: 'Sesudah',
} as const;

const FILTER = [
    { id: 'semua', label: 'Semua' },
    { id: 'selesai', label: 'Selesai' },
    { id: 'berjalan', label: 'Berjalan' },
    { id: 'direncanakan', label: 'Direncanakan' },
] as const;

function tanggal(iso: string) {
    return new Date(`${iso}T12:00:00`).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

function periode(k: KegiatanDesa) {
    if (k.start && k.end) {
        return `${tanggal(k.start)} sampai ${tanggal(k.end)}`;
    }

    if (k.start) {
        return `Mulai ${tanggal(k.start)}`;
    }

    return null;
}

export function StatusChip({ status }: { status: KegiatanDesa['status'] }) {
    const { label, className, Icon } = STATUS[status];

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-[0.75rem] font-semibold',
                className,
            )}
        >
            <Icon className="size-3.5" aria-hidden="true" />
            {label}
        </span>
    );
}

/** Satu foto dokumentasi. Foto unggahan dimuat dari /media, foto bawaan dari koleksi situs. */
function FotoBukti({
    foto,
    sample,
    sizes,
    className,
}: {
    foto: FotoDokumentasi;
    sample: boolean;
    sizes: string;
    className?: string;
}) {
    return (
        <div className={cn('relative', className)}>
            {foto.src ? (
                <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-stone">
                    <img
                        src={foto.src}
                        alt={foto.caption ?? 'Foto dokumentasi kegiatan'}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover"
                    />
                </div>
            ) : (
                foto.imageKey && (
                    <Photo
                        image={foto.imageKey}
                        sizes={sizes}
                        alt={foto.caption ?? undefined}
                        className="aspect-[4/3] rounded-md"
                    />
                )
            )}
            {sample && (
                <span className="absolute top-2 left-2 rounded-none bg-ink/75 px-2 py-1 text-[0.6875rem] leading-none font-medium text-white">
                    Foto contoh
                </span>
            )}
        </div>
    );
}

function Keterangan({ foto }: { foto: FotoDokumentasi }) {
    return (
        <figcaption className="mt-2">
            <p className="text-[0.8125rem] font-semibold text-steel">
                {TAHAP[foto.stage]}
                {foto.date && (
                    <span className="mm-muted font-normal text-ink-muted">
                        {' '}
                        · {tanggal(foto.date)}
                    </span>
                )}
            </p>
            {foto.caption && (
                <p className="mm-muted text-[0.875rem] text-ink-muted">
                    {foto.caption}
                </p>
            )}
        </figcaption>
    );
}

/** Foto yang mewakili kegiatan di kartu: hasil akhir lebih dulu, lalu proses, lalu kondisi awal. */
function fotoUtama(k: KegiatanDesa) {
    return (
        k.photos.find((f) => f.stage === 'sesudah') ??
        k.photos.find((f) => f.stage === 'proses') ??
        k.photos[0]
    );
}

export function KartuKegiatan({
    kegiatan,
    onBuka,
}: {
    kegiatan: KegiatanDesa;
    onBuka: () => void;
}) {
    const utama = fotoUtama(kegiatan);
    const value = percent(kegiatan.spent, kegiatan.budget);

    return (
        <li className="flex">
            <button
                type="button"
                onClick={onBuka}
                className="group flex w-full cursor-pointer flex-col overflow-hidden rounded-lg border border-stone bg-white text-left transition-colors hover:border-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
            >
                <div className="relative">
                    {utama ? (
                        <FotoBukti
                            foto={utama}
                            sample={kegiatan.isSample}
                            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                            className="[&>div]:rounded-none"
                        />
                    ) : (
                        <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 bg-wash px-6 text-center">
                            <Camera
                                className="size-7 text-steel"
                                aria-hidden="true"
                            />
                            <p className="mm-muted text-[0.875rem] text-ink-muted">
                                Dokumentasi menyusul setelah kegiatan
                                berlangsung
                            </p>
                        </div>
                    )}
                    <div className="absolute top-2 right-2">
                        <StatusChip status={kegiatan.status} />
                    </div>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-5">
                    <p className="text-[0.8125rem] font-semibold tracking-[0.08em] text-steel uppercase">
                        {kegiatan.field}
                    </p>
                    <h3 className="font-display text-[1.125rem] leading-snug font-bold text-navy group-hover:underline">
                        {kegiatan.title}
                    </h3>
                    {kegiatan.place && (
                        <p className="mm-muted flex items-center gap-1.5 text-[0.875rem] text-ink-muted">
                            <MapPin className="size-4" aria-hidden="true" />
                            {kegiatan.place}
                        </p>
                    )}
                    <div className="mt-auto grid gap-2 pt-2">
                        <ProgressBar value={value} colored={false} />
                        <p className="text-[0.875rem] text-ink tabular-nums">
                            <span className="mm-muted text-ink-muted">
                                {formatRupiah(kegiatan.spent)} dari{' '}
                            </span>
                            {formatRupiah(kegiatan.budget)}
                        </p>
                        <p className="flex items-center gap-1.5 text-[0.8125rem] font-semibold text-navy">
                            <Camera className="size-4" aria-hidden="true" />
                            {kegiatan.photos.length > 0
                                ? `${kegiatan.photos.length} foto dokumentasi`
                                : 'Belum ada foto'}
                        </p>
                    </div>
                </div>
            </button>
        </li>
    );
}

function RincianKegiatan({ kegiatan }: { kegiatan: KegiatanDesa }) {
    const sebelum = kegiatan.photos.filter((f) => f.stage === 'sebelum');
    const sesudah = kegiatan.photos.filter((f) => f.stage === 'sesudah');
    const proses = kegiatan.photos.filter((f) => f.stage === 'proses');
    const dibandingkan = sebelum.length > 0 && sesudah.length > 0;
    const lain = dibandingkan
        ? [...proses, ...sebelum.slice(1), ...sesudah.slice(1)]
        : kegiatan.photos;
    const value = percent(kegiatan.spent, kegiatan.budget);
    const waktu = periode(kegiatan);

    const fakta = [
        { label: 'Bidang', value: kegiatan.field },
        { label: 'Lokasi', value: kegiatan.place },
        { label: 'Sumber dana', value: kegiatan.fundSource },
        { label: 'Waktu', value: waktu },
    ].filter((f) => f.value);

    return (
        <div className="flex flex-col gap-6">
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                {fakta.map((f) => (
                    <div key={f.label}>
                        <dt className="mm-muted text-[0.8125rem] text-ink-muted">
                            {f.label}
                        </dt>
                        <dd className="text-[0.9375rem] font-medium text-ink">
                            {f.value}
                        </dd>
                    </div>
                ))}
            </dl>

            <div className="rounded-lg border border-stone bg-wash/50 p-4">
                <div className="flex items-center gap-3">
                    <ProgressBar
                        value={value}
                        colored={false}
                        className="flex-1"
                    />
                    <span className="w-14 text-right text-[0.875rem] font-semibold text-navy tabular-nums">
                        {Math.round(value)}%
                    </span>
                </div>
                <p className="mt-2 text-[0.9375rem] text-ink tabular-nums">
                    Realisasi {formatRupiah(kegiatan.spent)} dari anggaran{' '}
                    {formatRupiah(kegiatan.budget)}
                </p>
            </div>

            {kegiatan.description && (
                <p className="text-[1rem] leading-[1.65] text-ink">
                    {kegiatan.description}
                </p>
            )}

            <section aria-label="Dokumentasi kegiatan">
                <h4 className="font-display text-[1.125rem] font-bold text-navy">
                    Bukti dokumentasi
                </h4>
                {kegiatan.photos.length === 0 ? (
                    <p className="mm-muted mt-2 text-[0.9375rem] text-ink-muted">
                        Foto belum diunggah. Dokumentasi ditambahkan oleh
                        Pemerintah Desa setelah kegiatan berlangsung.
                    </p>
                ) : (
                    <div className="mt-3 flex flex-col gap-6">
                        {dibandingkan && (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {[sebelum[0], sesudah[0]].map((foto) => (
                                    <figure key={foto.id}>
                                        <FotoBukti
                                            foto={foto}
                                            sample={kegiatan.isSample}
                                            sizes="(min-width: 640px) 360px, 100vw"
                                        />
                                        <Keterangan foto={foto} />
                                    </figure>
                                ))}
                            </div>
                        )}
                        {lain.length > 0 && (
                            <div className="grid gap-4 sm:grid-cols-2">
                                {lain.map((foto) => (
                                    <figure key={foto.id}>
                                        <FotoBukti
                                            foto={foto}
                                            sample={kegiatan.isSample}
                                            sizes="(min-width: 640px) 360px, 100vw"
                                        />
                                        <Keterangan foto={foto} />
                                    </figure>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </section>

            {kegiatan.isSample && (
                <p className="mm-muted text-[0.8125rem] leading-relaxed text-ink-muted">
                    Data Contoh. Angka dan foto pada kegiatan ini hanya untuk
                    memperlihatkan cara kerja CMS, bukan kegiatan atau anggaran
                    Desa Marga Mulya.
                </p>
            )}
        </div>
    );
}

/** Jendela rincian satu kegiatan beserta bukti dokumentasinya. */
export function DialogKegiatan({
    dibuka,
    onTutup,
}: {
    dibuka: KegiatanDesa | null;
    onTutup: () => void;
}) {
    return (
        <Dialog
            open={dibuka !== null}
            onOpenChange={(buka) => !buka && onTutup()}
        >
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                {dibuka && (
                    <>
                        <DialogHeader className="text-left">
                            <div className="flex flex-wrap items-center gap-2">
                                <StatusChip status={dibuka.status} />
                                {dibuka.isSample && <SampleBadge />}
                            </div>
                            <DialogTitle className="text-left font-display text-[1.375rem] leading-snug font-bold text-navy">
                                {dibuka.title}
                            </DialogTitle>
                            <DialogDescription>
                                Rincian kegiatan dan bukti dokumentasinya.
                            </DialogDescription>
                        </DialogHeader>
                        <RincianKegiatan kegiatan={dibuka} />
                    </>
                )}
            </DialogContent>
        </Dialog>
    );
}

/** Daftar kegiatan desa dengan bukti foto. Kartu dibuka sebagai jendela rincian. */
export function KegiatanSection({ kegiatan }: { kegiatan: KegiatanDesa[] }) {
    const [filter, setFilter] =
        useState<(typeof FILTER)[number]['id']>('semua');
    const [dibuka, setDibuka] = useState<KegiatanDesa | null>(null);

    const tampil =
        filter === 'semua'
            ? kegiatan
            : kegiatan.filter((k) => k.status === filter);
    const contoh = kegiatan.some((k) => k.isSample);

    return (
        <section
            id="kegiatan"
            aria-labelledby="kegiatan-title"
            className="scroll-mt-24 border-y border-stone bg-wash py-10 sm:py-14"
        >
            <Container className="flex flex-col gap-8">
                <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <h2
                            id="kegiatan-title"
                            className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.15] font-bold tracking-[-0.01em] text-navy"
                        >
                            Kegiatan dan bukti pelaksanaan
                        </h2>
                        {contoh && <SampleBadge />}
                    </div>
                    <p className="max-w-[52rem] text-[1.0625rem] leading-[1.65] text-ink-muted">
                        Setiap kegiatan menampilkan anggaran, realisasi, dan
                        foto kondisi sebelum, saat, dan sesudah pengerjaan. Buka
                        kartunya untuk melihat buktinya.
                    </p>
                </div>

                {kegiatan.length === 0 ? (
                    <p className="mm-muted rounded-lg border border-dashed border-sky p-8 text-center text-ink-muted">
                        Belum ada kegiatan yang dipublikasikan.
                    </p>
                ) : (
                    <>
                        <div
                            role="group"
                            aria-label="Saring menurut status"
                            className="flex flex-wrap gap-2"
                        >
                            {FILTER.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    aria-pressed={filter === item.id}
                                    onClick={() => setFilter(item.id)}
                                    className={cn(
                                        'inline-flex min-h-11 cursor-pointer items-center rounded-full border px-4 text-[0.9375rem] font-medium transition-colors',
                                        filter === item.id
                                            ? 'border-navy bg-navy text-white'
                                            : 'border-sky bg-white text-navy hover:bg-wash',
                                    )}
                                >
                                    {item.label}
                                </button>
                            ))}
                        </div>

                        {tampil.length === 0 ? (
                            <p className="mm-muted text-ink-muted">
                                Tidak ada kegiatan dengan status ini.
                            </p>
                        ) : (
                            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {tampil.map((k) => (
                                    <KartuKegiatan
                                        key={k.id}
                                        kegiatan={k}
                                        onBuka={() => setDibuka(k)}
                                    />
                                ))}
                            </ul>
                        )}
                    </>
                )}
            </Container>

            <DialogKegiatan dibuka={dibuka} onTutup={() => setDibuka(null)} />
        </section>
    );
}
