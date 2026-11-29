import type { ReactNode } from 'react';
import InputError from '@/components/input-error';
import { Label } from '@/components/ui/label';
import { images } from '@/data/homepage';
import type { ImageKey } from '@/data/homepage';
import { src } from '@/components/home/photo';

const selectClass =
    'h-9 w-full rounded-md border border-input bg-transparent px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm';

/** Satu kolom formulir: label, isi, petunjuk, dan pesan galat. */
export function Kolom({
    id,
    label,
    hint,
    error,
    wajib,
    children,
}: {
    id: string;
    label: string;
    hint?: string;
    error?: string;
    /** true: tandai Wajib. false: tandai Opsional. Tanpa nilai: tanpa tanda. */
    wajib?: boolean;
    children: ReactNode;
}) {
    return (
        <div className="grid content-start gap-2">
            <Label htmlFor={id} className="flex flex-wrap items-center gap-2">
                {label}
                {wajib !== undefined && (
                    <span
                        className={
                            wajib
                                ? 'rounded border border-navy px-1.5 text-xs font-semibold text-navy'
                                : 'rounded border border-border px-1.5 text-xs font-normal text-muted-foreground'
                        }
                    >
                        {wajib ? 'Wajib' : 'Opsional'}
                    </span>
                )}
            </Label>
            {children}
            {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
            <InputError message={error} />
        </div>
    );
}

/** Kotak centang. Nilai 0 ikut terkirim saat tidak dicentang, supaya validasi boolean lolos. */
export function Pilihan({
    name,
    label,
    hint,
    defaultChecked,
}: {
    name: string;
    label: string;
    hint: string;
    defaultChecked: boolean;
}) {
    return (
        <div className="flex items-start gap-3">
            <input type="hidden" name={name} value="0" />
            <input
                type="checkbox"
                id={name}
                name={name}
                value="1"
                defaultChecked={defaultChecked}
                className="mt-1 size-4 shrink-0 accent-primary"
            />
            <div className="grid gap-0.5">
                <Label htmlFor={name}>{label}</Label>
                <p className="text-sm text-muted-foreground">{hint}</p>
            </div>
        </div>
    );
}

/** Pilihan dari daftar tetap, misalnya kategori. */
export function PilihanDaftar({
    id,
    name,
    options,
    defaultValue,
}: {
    id: string;
    name: string;
    options: string[];
    defaultValue?: string;
}) {
    return (
        <select
            id={id}
            name={name}
            defaultValue={defaultValue ?? options[0]}
            className={selectClass}
        >
            {options.map((opsi) => (
                <option key={opsi} value={opsi}>
                    {opsi}
                </option>
            ))}
        </select>
    );
}

/** Pilihan dengan nilai tersimpan (kunci) yang berbeda dari teks yang tampil. */
export function PilihanKunci({
    id,
    name,
    options,
    defaultValue,
}: {
    id: string;
    name: string;
    options: { value: string; label: string }[];
    defaultValue?: string;
}) {
    return (
        <select
            id={id}
            name={name}
            defaultValue={defaultValue ?? options[0]?.value}
            className={selectClass}
        >
            {options.map((opsi) => (
                <option key={opsi.value} value={opsi.value}>
                    {opsi.label}
                </option>
            ))}
        </select>
    );
}

/**
 * Pilih foto dari koleksi situs, lengkap dengan kredit lisensinya.
 * Unggah foto sendiri belum tersedia karena Vercel tidak menyimpan file yang diunggah.
 */
export function PilihGambar({
    id,
    name,
    defaultValue,
    bolehKosong = false,
}: {
    id: string;
    name: string;
    defaultValue?: string;
    /** Tambahkan pilihan "Tanpa foto" untuk isian yang tidak wajib. */
    bolehKosong?: boolean;
}) {
    const keys = Object.keys(images) as ImageKey[];

    return (
        <div className="grid gap-3">
            <select
                id={id}
                name={name}
                defaultValue={defaultValue ?? (bolehKosong ? '' : keys[0])}
                className={selectClass}
            >
                {bolehKosong && <option value="">Tanpa foto</option>}
                {keys.map((key) => (
                    <option key={key} value={key}>
                        {images[key].alt}
                    </option>
                ))}
            </select>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {keys.map((key) => (
                    <img
                        key={key}
                        src={src(key)}
                        alt=""
                        loading="lazy"
                        className="aspect-[4/3] w-full rounded-md border object-cover"
                    />
                ))}
            </div>
            <p className="text-sm text-muted-foreground">
                Pilih dari koleksi foto situs. Urutan gambar kecil di atas sama
                dengan urutan pilihan.
            </p>
        </div>
    );
}

/** Satu bagian formulir bernomor, dengan judul dan penjelasan singkat. */
export function Bagian({
    nomor,
    judul,
    penjelasan,
    children,
}: {
    nomor: number;
    judul: string;
    penjelasan?: string;
    children: ReactNode;
}) {
    return (
        <section
            aria-labelledby={`bagian-${nomor}`}
            className="grid gap-5 rounded-xl border bg-card p-4 sm:p-6"
        >
            <div className="flex items-start gap-3">
                <span
                    aria-hidden="true"
                    className="flex size-8 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-bold text-white"
                >
                    {nomor}
                </span>
                <div className="grid gap-0.5">
                    <h2
                        id={`bagian-${nomor}`}
                        className="text-lg leading-snug font-semibold text-navy"
                    >
                        {judul}
                    </h2>
                    {penjelasan && (
                        <p className="text-sm text-muted-foreground">
                            {penjelasan}
                        </p>
                    )}
                </div>
            </div>
            {children}
        </section>
    );
}
