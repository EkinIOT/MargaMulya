import { Plus, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { UnggahPotret } from './unggah-potret';

type Baris = {
    kelompok: string;
    jabatan: string;
    nama: string;
    foto: number | null;
};

const bersih = (teks: string) => teks.replace(/[|\r\n]/g, ' ');

function dariTeks(teks: string): Baris[] {
    return teks
        .split(/\r?\n/)
        .map((b) => b.trim())
        .filter(Boolean)
        .map((b) => {
            const [kelompok = '', jabatan = '', nama = '', foto = ''] = b
                .split('|')
                .map((x) => x.trim());

            return {
                kelompok,
                jabatan,
                nama,
                foto: /^\d+$/.test(foto) ? Number(foto) : null,
            };
        });
}

function keTeks(baris: Baris[]) {
    return baris
        .filter((b) => b.kelompok.trim() !== '' || b.jabatan.trim() !== '')
        .map((b) =>
            [b.kelompok.trim(), b.jabatan.trim(), b.nama.trim(), b.foto ?? '']
                .join(' | ')
                .replace(/(\s\|\s?)+$/, ''),
        )
        .join('\n');
}

/**
 * Editor perangkat desa per baris, lengkap dengan foto. Hasilnya dikirim sebagai satu
 * kolom teks `perangkat` berformat: kelompok | jabatan | nama | id foto.
 * Urutan baris menentukan urutan di situs: kelompok pertama jadi pimpinan di puncak bagan.
 */
export function EditorPerangkat({ awal }: { awal: string }) {
    const [baris, setBaris] = useState<Baris[]>(() => dariTeks(awal));

    const ubah = (i: number, bagian: Partial<Baris>) =>
        setBaris((lama) =>
            lama.map((b, k) => (k === i ? { ...b, ...bagian } : b)),
        );

    return (
        <div className="grid gap-4">
            <input type="hidden" name="perangkat" value={keTeks(baris)} />
            {baris.map((b, i) => (
                <div
                    key={i}
                    className="grid gap-3 rounded-lg border p-4 sm:grid-cols-[1fr_auto]"
                >
                    <div className="grid gap-3 sm:grid-cols-3">
                        <Input
                            aria-label={`Kelompok, baris ${i + 1}`}
                            placeholder="Kelompok (mis. Pimpinan)"
                            maxLength={60}
                            value={b.kelompok}
                            onChange={(e) =>
                                ubah(i, { kelompok: bersih(e.target.value) })
                            }
                        />
                        <Input
                            aria-label={`Jabatan, baris ${i + 1}`}
                            placeholder="Jabatan"
                            maxLength={80}
                            value={b.jabatan}
                            onChange={(e) =>
                                ubah(i, { jabatan: bersih(e.target.value) })
                            }
                        />
                        <Input
                            aria-label={`Nama, baris ${i + 1}`}
                            placeholder="Nama (boleh kosong)"
                            maxLength={80}
                            value={b.nama}
                            onChange={(e) =>
                                ubah(i, { nama: bersih(e.target.value) })
                            }
                        />
                        <div className="sm:col-span-3">
                            <UnggahPotret
                                mediaId={b.foto}
                                onUbah={(foto) => ubah(i, { foto })}
                                label={`Foto ${b.jabatan || 'perangkat'}`}
                                ukuran="size-14"
                            />
                        </div>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Hapus baris ${i + 1}`}
                        onClick={() =>
                            setBaris((lama) => lama.filter((_, k) => k !== i))
                        }
                    >
                        <X />
                    </Button>
                </div>
            ))}
            <div>
                <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                        setBaris((lama) => [
                            ...lama,
                            {
                                kelompok: lama.at(-1)?.kelompok ?? '',
                                jabatan: '',
                                nama: '',
                                foto: null,
                            },
                        ])
                    }
                >
                    <Plus />
                    Tambah jabatan
                </Button>
            </div>
        </div>
    );
}
