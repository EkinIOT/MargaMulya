import { Link, router } from '@inertiajs/react';
import {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ExternalLink,
    MoreHorizontal,
    Pencil,
    Search,
    Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { FotoMini } from '@/components/admin/foto-mini';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

const PER_HALAMAN = 10;

type Nada = 'hijau' | 'abu' | 'kuning' | 'navy';

const NADA: Record<Nada, string> = {
    hijau: 'border-emerald-300 bg-emerald-50 text-emerald-900',
    abu: 'border-border bg-muted text-muted-foreground',
    kuning: 'border-amber-300 bg-amber-50 text-amber-950',
    navy: 'border-navy bg-navy text-white',
};

/** Lencana status. Selalu berisi teks, warna hanya pendukung. */
export function Lencana({
    nada,
    children,
}: {
    nada: Nada;
    children: ReactNode;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center rounded-md border px-2 py-0.5 text-xs leading-5 font-semibold whitespace-nowrap',
                NADA[nada],
            )}
        >
            {children}
        </span>
    );
}

type Dasar = {
    id: number;
    diterbitkan: boolean;
    dataContoh: boolean;
};

type Saring = 'semua' | 'tampil' | 'sembunyi' | 'perlu' | 'contoh';

const PILIHAN_STATUS: { nilai: Saring; label: string }[] = [
    { nilai: 'semua', label: 'Semua status' },
    { nilai: 'tampil', label: 'Tampil di situs' },
    { nilai: 'sembunyi', label: 'Disembunyikan' },
    { nilai: 'perlu', label: 'Perlu dilengkapi' },
    { nilai: 'contoh', label: 'Data contoh' },
];

function Statistik({
    label,
    nilai,
    catatan,
}: {
    label: string;
    nilai: number;
    catatan?: string;
}) {
    return (
        <div className="rounded-lg border bg-card px-3 py-2 sm:px-4 sm:py-3">
            <p className="text-xs text-muted-foreground sm:text-sm">{label}</p>
            <p className="text-2xl font-bold text-navy tabular-nums">{nilai}</p>
            {catatan && (
                <p className="hidden text-xs text-muted-foreground sm:block">
                    {catatan}
                </p>
            )}
        </div>
    );
}

function Pilih({
    id,
    label,
    value,
    onChange,
    children,
}: {
    id: string;
    label: string;
    value: string;
    onChange: (v: string) => void;
    children: ReactNode;
}) {
    return (
        <div className="relative">
            <label htmlFor={id} className="sr-only">
                {label}
            </label>
            <select
                id={id}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="h-11 w-full appearance-none rounded-md border border-input bg-background pr-9 pl-3 text-sm shadow-xs focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
            >
                {children}
            </select>
            <ChevronDown
                className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
            />
        </div>
    );
}

/**
 * Daftar admin untuk produk dan destinasi: ringkasan angka, pencarian, penyaring,
 * baris yang memuat foto + nama + info dalam satu kolom, menu aksi, dan halaman.
 * Tidak memakai tabel lebar, jadi tidak pernah melebar keluar layar.
 */
export function DaftarAdmin<T extends Dasar>({
    daftar,
    dasarUrl,
    jenis,
    kosong,
    foto,
    judul,
    info,
    kategori,
    teksCari,
    perluDilengkapi,
    lencanaTambahan,
    urlPublik,
}: {
    daftar: T[];
    dasarUrl: string;
    /** Kata benda untuk teks, contoh: "produk". */
    jenis: string;
    kosong: string;
    /** Tanpa ini, baris tidak memuat kotak foto (untuk data tanpa foto). */
    foto?: (item: T) => { foto: string | null; gambar: string | null };
    judul: (item: T) => string;
    info: (item: T) => ReactNode;
    kategori: (item: T) => string;
    teksCari: (item: T) => string;
    /** Alasan data belum lengkap, atau null bila sudah lengkap. */
    perluDilengkapi: (item: T) => string | null;
    lencanaTambahan?: (item: T) => ReactNode;
    urlPublik?: string;
}) {
    const [kata, setKata] = useState('');
    const [status, setStatus] = useState<Saring>('semua');
    const [pilihKategori, setPilihKategori] = useState('');
    const [halaman, setHalaman] = useState(1);
    const [hapus, setHapus] = useState<T | null>(null);

    const semuaKategori = useMemo(
        () => Array.from(new Set(daftar.map(kategori))).sort(),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [daftar],
    );

    const jumlahTampil = daftar.filter((d) => d.diterbitkan).length;
    const jumlahPerlu = daftar.filter(
        (d) => perluDilengkapi(d) !== null,
    ).length;

    const hasil = daftar.filter((d) => {
        if (
            kata.trim() !== '' &&
            !teksCari(d).toLowerCase().includes(kata.trim().toLowerCase())
        ) {
            return false;
        }

        if (pilihKategori !== '' && kategori(d) !== pilihKategori) {
            return false;
        }

        switch (status) {
            case 'tampil':
                return d.diterbitkan;
            case 'sembunyi':
                return !d.diterbitkan;
            case 'perlu':
                return perluDilengkapi(d) !== null;
            case 'contoh':
                return d.dataContoh;
            default:
                return true;
        }
    });

    const totalHalaman = Math.max(1, Math.ceil(hasil.length / PER_HALAMAN));
    const aktif = Math.min(halaman, totalHalaman);
    const awal = (aktif - 1) * PER_HALAMAN;
    const tampil = hasil.slice(awal, awal + PER_HALAMAN);

    useEffect(() => setHalaman(1), [kata, status, pilihKategori]);

    const menyaring = kata !== '' || status !== 'semua' || pilihKategori !== '';

    if (daftar.length === 0) {
        return (
            <p className="rounded-lg border border-dashed p-8 text-center text-base text-muted-foreground">
                {kosong}
            </p>
        );
    }

    return (
        <div className="flex flex-col gap-5">
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <Statistik label="Total" nilai={daftar.length} />
                <Statistik
                    label="Tampil di situs"
                    nilai={jumlahTampil}
                    catatan={`${daftar.length - jumlahTampil} disembunyikan`}
                />
                <Statistik
                    label="Perlu dilengkapi"
                    nilai={jumlahPerlu}
                    catatan={
                        jumlahPerlu === 0 ? 'Semua sudah lengkap' : undefined
                    }
                />
            </div>

            <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
                <div className="relative">
                    <label htmlFor="cari-admin" className="sr-only">
                        Cari {jenis}
                    </label>
                    <Search
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                    />
                    <input
                        id="cari-admin"
                        type="search"
                        value={kata}
                        onChange={(e) => setKata(e.target.value)}
                        placeholder={`Cari ${jenis}`}
                        autoComplete="off"
                        className="h-11 w-full rounded-md border border-input bg-background pr-3 pl-9 text-sm shadow-xs placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                    />
                </div>
                <Pilih
                    id="status-admin"
                    label="Saring menurut status"
                    value={status}
                    onChange={(v) => setStatus(v as Saring)}
                >
                    {PILIHAN_STATUS.map((o) => (
                        <option key={o.nilai} value={o.nilai}>
                            {o.label}
                        </option>
                    ))}
                </Pilih>
                {semuaKategori.length > 1 && (
                    <Pilih
                        id="kategori-admin"
                        label="Saring menurut kategori"
                        value={pilihKategori}
                        onChange={setPilihKategori}
                    >
                        <option value="">Semua kategori</option>
                        {semuaKategori.map((k) => (
                            <option key={k} value={k}>
                                {k}
                            </option>
                        ))}
                    </Pilih>
                )}
            </div>

            {hasil.length === 0 ? (
                <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed p-8 text-center">
                    <p className="text-base text-muted-foreground">
                        Tidak ada {jenis} yang cocok.
                    </p>
                    {menyaring && (
                        <Button
                            variant="outline"
                            onClick={() => {
                                setKata('');
                                setStatus('semua');
                                setPilihKategori('');
                            }}
                        >
                            Hapus pencarian dan filter
                        </Button>
                    )}
                </div>
            ) : (
                <ul className="divide-y rounded-lg border bg-card">
                    {tampil.map((d) => {
                        const kurang = perluDilengkapi(d);

                        return (
                            <li
                                key={d.id}
                                className="flex items-start gap-3 p-3 sm:gap-4 sm:p-4"
                            >
                                {foto && (
                                    <div className="shrink-0 [&_img]:w-24 sm:[&_img]:w-32">
                                        <FotoMini {...foto(d)} />
                                    </div>
                                )}

                                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                                    <Link
                                        href={`${dasarUrl}/${d.id}/edit`}
                                        className="text-base leading-snug font-semibold text-navy underline-offset-4 hover:underline"
                                    >
                                        {judul(d)}
                                    </Link>
                                    <div className="text-sm text-muted-foreground">
                                        {info(d)}
                                    </div>
                                    <div className="mt-0.5 flex flex-wrap gap-1.5">
                                        <Lencana
                                            nada={
                                                d.diterbitkan ? 'hijau' : 'abu'
                                            }
                                        >
                                            {d.diterbitkan
                                                ? 'Tampil'
                                                : 'Disembunyikan'}
                                        </Lencana>
                                        {d.dataContoh && (
                                            <Lencana nada="kuning">
                                                Data contoh
                                            </Lencana>
                                        )}
                                        {kurang && (
                                            <Lencana nada="kuning">
                                                Perlu dilengkapi
                                            </Lencana>
                                        )}
                                        {lencanaTambahan?.(d)}
                                    </div>
                                    {kurang && (
                                        <p className="text-sm text-amber-900">
                                            {kurang}
                                        </p>
                                    )}
                                </div>

                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="size-11 shrink-0"
                                            aria-label={`Aksi untuk ${judul(d)}`}
                                        >
                                            <MoreHorizontal />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href={`${dasarUrl}/${d.id}/edit`}
                                            >
                                                <Pencil />
                                                Ubah
                                            </Link>
                                        </DropdownMenuItem>
                                        {urlPublik && d.diterbitkan && (
                                            <DropdownMenuItem asChild>
                                                <a
                                                    href={urlPublik}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    <ExternalLink />
                                                    Lihat di situs
                                                </a>
                                            </DropdownMenuItem>
                                        )}
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            variant="destructive"
                                            onSelect={() => setHapus(d)}
                                        >
                                            <Trash2 />
                                            Hapus
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </li>
                        );
                    })}
                </ul>
            )}

            {hasil.length > PER_HALAMAN && (
                <nav
                    aria-label="Halaman daftar"
                    className="flex flex-wrap items-center justify-between gap-3"
                >
                    <p className="text-sm text-muted-foreground">
                        Menampilkan {awal + 1}-
                        {Math.min(awal + PER_HALAMAN, hasil.length)} dari{' '}
                        {hasil.length} {jenis}
                    </p>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            disabled={aktif === 1}
                            onClick={() => setHalaman(aktif - 1)}
                        >
                            <ChevronLeft />
                            Sebelumnya
                        </Button>
                        <span className="text-sm tabular-nums">
                            {aktif} / {totalHalaman}
                        </span>
                        <Button
                            variant="outline"
                            disabled={aktif === totalHalaman}
                            onClick={() => setHalaman(aktif + 1)}
                        >
                            Berikutnya
                            <ChevronRight />
                        </Button>
                    </div>
                </nav>
            )}

            <Dialog
                open={hapus !== null}
                onOpenChange={(b) => !b && setHapus(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Hapus {jenis} ini?</DialogTitle>
                        <DialogDescription>
                            {hapus ? `"${judul(hapus)}" ` : ''}akan dihapus
                            selamanya dan tidak bisa dikembalikan. Bila hanya
                            ingin menyembunyikan dari situs, pilih Ubah lalu
                            hilangkan centang "Tampilkan di situs".
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-2 sm:gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setHapus(null)}
                        >
                            Batal
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => {
                                if (hapus) {
                                    router.delete(`${dasarUrl}/${hapus.id}`, {
                                        preserveScroll: true,
                                        onFinish: () => setHapus(null),
                                    });
                                }
                            }}
                        >
                            Ya, hapus
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
