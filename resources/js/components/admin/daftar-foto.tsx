import { ImagePlus, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { src as srcBawaan } from '@/components/home/photo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { ImageKey } from '@/data/homepage';
import { kompresFoto, unggahFoto } from '@/lib/kompres-foto';

export type FotoKegiatan = {
    media_id: number | null;
    gambar: string | null;
    tahap: string;
    keterangan: string | null;
    tanggal: string | null;
};

type Baris = FotoKegiatan & { kunci: number };

const NAMA_TAHAP: Record<string, string> = {
    sebelum: 'Sebelum',
    proses: 'Saat pengerjaan',
    sesudah: 'Sesudah',
};

const selectClass =
    'h-9 w-full rounded-md border border-input bg-transparent px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm';

function alamatFoto(f: { media_id: number | null; gambar: string | null }) {
    return f.media_id
        ? `/media/${f.media_id}`
        : srcBawaan((f.gambar ?? 'kantorDesa') as ImageKey);
}

/**
 * Daftar foto dokumentasi satu kegiatan. Foto dikecilkan di browser, diunggah ke /admin/media,
 * lalu id-nya ikut terkirim bersama formulir lewat kolom tersembunyi foto[i][...].
 */
export function DaftarFoto({
    awal,
    tahap,
    galat,
}: {
    awal: FotoKegiatan[];
    tahap: string[];
    galat: string[];
}) {
    const kunciBerikut = useRef(awal.length);
    const [baris, setBaris] = useState<Baris[]>(
        awal.map((f, i) => ({ ...f, kunci: i })),
    );
    const [tahapBaru, setTahapBaru] = useState(tahap[tahap.length - 1]);
    const [sedangUnggah, setSedangUnggah] = useState(0);
    const [pesan, setPesan] = useState<string | null>(null);
    const inputBerkas = useRef<HTMLInputElement>(null);

    function ubah(kunci: number, perubahan: Partial<Baris>) {
        setBaris((lama) =>
            lama.map((b) => (b.kunci === kunci ? { ...b, ...perubahan } : b)),
        );
    }

    async function tambah(daftar: FileList | null) {
        if (!daftar || daftar.length === 0) {
            return;
        }

        setPesan(null);
        const berkas = Array.from(daftar);
        setSedangUnggah((n) => n + berkas.length);

        for (const satu of berkas) {
            try {
                const kecil = await kompresFoto(satu);
                const hasil = await unggahFoto(kecil);
                const kunci = kunciBerikut.current++;

                setBaris((lama) => [
                    ...lama,
                    {
                        kunci,
                        media_id: hasil.id,
                        gambar: null,
                        tahap: tahapBaru,
                        keterangan: null,
                        tanggal: null,
                    },
                ]);
            } catch (e) {
                setPesan(
                    `${satu.name}: ${e instanceof Error ? e.message : 'gagal diunggah.'}`,
                );
            } finally {
                setSedangUnggah((n) => n - 1);
            }
        }

        if (inputBerkas.current) {
            inputBerkas.current.value = '';
        }
    }

    return (
        <div className="grid gap-4">
            <div className="flex flex-wrap items-end gap-3 rounded-lg border p-4">
                <div className="grid gap-2">
                    <label htmlFor="tahap-baru" className="text-sm font-medium">
                        Tahap foto yang akan diunggah
                    </label>
                    <select
                        id="tahap-baru"
                        value={tahapBaru}
                        onChange={(e) => setTahapBaru(e.target.value)}
                        className={selectClass}
                    >
                        {tahap.map((t) => (
                            <option key={t} value={t}>
                                {NAMA_TAHAP[t] ?? t}
                            </option>
                        ))}
                    </select>
                </div>
                <Button
                    type="button"
                    variant="outline"
                    disabled={sedangUnggah > 0 || baris.length >= 12}
                    onClick={() => inputBerkas.current?.click()}
                >
                    <ImagePlus />
                    {sedangUnggah > 0
                        ? `Mengunggah ${sedangUnggah} foto...`
                        : 'Unggah foto'}
                </Button>
                <input
                    ref={inputBerkas}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="sr-only"
                    tabIndex={-1}
                    onChange={(e) => void tambah(e.target.files)}
                />
                <p className="basis-full text-sm text-muted-foreground">
                    Foto dikecilkan otomatis sebelum diunggah. Maksimal 12 foto
                    per kegiatan. Pilih tahapnya dulu, lalu unggah.
                </p>
            </div>

            {pesan && (
                <p role="alert" className="text-sm text-destructive">
                    {pesan}
                </p>
            )}
            {galat.map((g) => (
                <p key={g} role="alert" className="text-sm text-destructive">
                    {g}
                </p>
            ))}

            {baris.length === 0 ? (
                <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                    Belum ada foto dokumentasi.
                </p>
            ) : (
                <ul className="grid gap-3">
                    {baris.map((b, i) => (
                        <li
                            key={b.kunci}
                            className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[8rem_1fr]"
                        >
                            <img
                                src={alamatFoto(b)}
                                alt=""
                                loading="lazy"
                                className="aspect-[4/3] w-full rounded-md border object-cover"
                            />
                            <div className="grid gap-3">
                                {b.media_id !== null && (
                                    <input
                                        type="hidden"
                                        name={`foto[${i}][media_id]`}
                                        value={b.media_id}
                                    />
                                )}
                                {b.gambar && b.media_id === null && (
                                    <input
                                        type="hidden"
                                        name={`foto[${i}][gambar]`}
                                        value={b.gambar}
                                    />
                                )}
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <select
                                        aria-label="Tahap"
                                        name={`foto[${i}][tahap]`}
                                        value={b.tahap}
                                        onChange={(e) =>
                                            ubah(b.kunci, {
                                                tahap: e.target.value,
                                            })
                                        }
                                        className={selectClass}
                                    >
                                        {tahap.map((t) => (
                                            <option key={t} value={t}>
                                                {NAMA_TAHAP[t] ?? t}
                                            </option>
                                        ))}
                                    </select>
                                    <Input
                                        aria-label="Tanggal foto"
                                        type="date"
                                        name={`foto[${i}][tanggal]`}
                                        value={b.tanggal ?? ''}
                                        onChange={(e) =>
                                            ubah(b.kunci, {
                                                tanggal: e.target.value || null,
                                            })
                                        }
                                    />
                                </div>
                                <Input
                                    aria-label="Keterangan foto"
                                    placeholder="Keterangan singkat foto"
                                    name={`foto[${i}][keterangan]`}
                                    maxLength={150}
                                    value={b.keterangan ?? ''}
                                    onChange={(e) =>
                                        ubah(b.kunci, {
                                            keterangan: e.target.value,
                                        })
                                    }
                                />
                                <div>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        onClick={() =>
                                            setBaris((lama) =>
                                                lama.filter(
                                                    (x) => x.kunci !== b.kunci,
                                                ),
                                            )
                                        }
                                    >
                                        <Trash2 />
                                        Hapus foto
                                    </Button>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
