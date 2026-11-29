import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Kejadian = { waktu: string; genangan_cm: string };

type Hasil = {
    berhasil: boolean;
    pesan: string | null;
    ambang_disarankan_m: number | null;
    kejadian: {
        waktu: string;
        muka_air_total_m?: number;
        genangan_m?: number;
        ambang_m?: number;
        pesan?: string;
    }[];
};

function xsrf(): string {
    const cocok = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/);

    return cocok ? decodeURIComponent(cocok[1]) : '';
}

/**
 * Menghitung ambang zona dari kejadian rob nyata: muka air total model pada jam kejadian
 * dikurangi tinggi genangan. Memakai endpoint kalibrasi desa yang sama
 * (hanya kejadian dalam 92 hari terakhir yang bisa dicocokkan dengan data model).
 */
export function KalibrasiZona({
    onTerapkan,
}: {
    onTerapkan: (ambang: number, dasar: string) => void;
}) {
    const [baris, setBaris] = useState<Kejadian[]>([
        { waktu: '', genangan_cm: '' },
    ]);
    const [memuat, setMemuat] = useState(false);
    const [hasil, setHasil] = useState<Hasil | null>(null);
    const [galat, setGalat] = useState<string | null>(null);

    function ubah(i: number, bagian: Partial<Kejadian>) {
        setBaris((lama) =>
            lama.map((b, j) => (j === i ? { ...b, ...bagian } : b)),
        );
    }

    async function hitung() {
        const siap = baris.filter(
            (b) => b.waktu !== '' && b.genangan_cm !== '',
        );

        if (siap.length === 0) {
            setGalat('Isi minimal satu kejadian: waktu dan tinggi genangan.');

            return;
        }

        setMemuat(true);
        setGalat(null);
        setHasil(null);

        try {
            const res = await fetch('/admin/pesisir/kalibrasi', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': xsrf(),
                },
                body: JSON.stringify({
                    kejadian: siap.map((b) => ({
                        waktu: b.waktu,
                        genangan_m:
                            Number(b.genangan_cm.replace(',', '.')) / 100,
                    })),
                }),
            });

            if (!res.ok) {
                throw new Error(String(res.status));
            }

            setHasil((await res.json()) as Hasil);
        } catch {
            setGalat(
                'Perhitungan gagal. Periksa isian (tinggi genangan 0 sampai 200 cm) lalu coba lagi.',
            );
        } finally {
            setMemuat(false);
        }
    }

    return (
        <div className="grid gap-3 rounded-md border bg-muted/40 p-4">
            <div>
                <p className="text-sm font-semibold text-navy">
                    Hitung ambang dari kejadian rob
                </p>
                <p className="text-sm text-muted-foreground">
                    Isi kapan zona ini tergenang dan seberapa dalam (di titik
                    terendah zona). Hanya kejadian dalam 92 hari terakhir yang
                    bisa dicocokkan dengan data muka air. Untuk kejadian yang
                    lebih lama, isi ambang manual dari kalibrasi lain.
                </p>
            </div>
            {baris.map((b, i) => (
                <div key={i} className="flex flex-wrap items-end gap-3">
                    <label className="grid gap-1 text-sm">
                        <span>Waktu kejadian (WIB)</span>
                        <Input
                            type="datetime-local"
                            value={b.waktu}
                            onChange={(e) => ubah(i, { waktu: e.target.value })}
                        />
                    </label>
                    <label className="grid gap-1 text-sm">
                        <span>Tinggi genangan (cm)</span>
                        <Input
                            inputMode="decimal"
                            className="w-36"
                            placeholder="Contoh: 30"
                            value={b.genangan_cm}
                            onChange={(e) =>
                                ubah(i, { genangan_cm: e.target.value })
                            }
                        />
                    </label>
                    {baris.length > 1 && (
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() =>
                                setBaris((lama) =>
                                    lama.filter((_, j) => j !== i),
                                )
                            }
                        >
                            <Trash2 />
                            <span className="sr-only">Hapus kejadian</span>
                        </Button>
                    )}
                </div>
            ))}
            <div className="flex flex-wrap gap-3">
                <Button
                    type="button"
                    variant="outline"
                    disabled={baris.length >= 10}
                    onClick={() =>
                        setBaris((lama) => [
                            ...lama,
                            { waktu: '', genangan_cm: '' },
                        ])
                    }
                >
                    <Plus />
                    Tambah kejadian
                </Button>
                <Button type="button" onClick={hitung} disabled={memuat}>
                    {memuat ? 'Menghitung...' : 'Hitung ambang'}
                </Button>
            </div>
            {galat && (
                <p
                    role="alert"
                    className="text-sm font-medium text-destructive"
                >
                    {galat}
                </p>
            )}
            {hasil && (
                <div className="grid gap-2 text-sm" aria-live="polite">
                    {hasil.ambang_disarankan_m === null ? (
                        <p>
                            {hasil.pesan ??
                                'Tidak ada kejadian yang cocok dengan data model.'}
                        </p>
                    ) : (
                        <>
                            <ul className="grid gap-1">
                                {hasil.kejadian.map((k, i) => (
                                    <li key={i}>
                                        {k.ambang_m !== undefined
                                            ? `${k.waktu}: muka air total model ${k.muka_air_total_m} m, genangan ${k.genangan_m} m, ambang ${k.ambang_m} m`
                                            : `${k.waktu}: ${k.pesan ?? 'tidak bisa dicocokkan'}`}
                                    </li>
                                ))}
                            </ul>
                            <p className="font-semibold">
                                Ambang disarankan:{' '}
                                {String(hasil.ambang_disarankan_m).replace(
                                    '.',
                                    ',',
                                )}{' '}
                                m (median kejadian)
                            </p>
                            <div>
                                <Button
                                    type="button"
                                    onClick={() => {
                                        const n = hasil.kejadian.filter(
                                            (k) => k.ambang_m !== undefined,
                                        ).length;
                                        onTerapkan(
                                            hasil.ambang_disarankan_m as number,
                                            `Dihitung dari ${n} kejadian rob nyata di zona ini (waktu dan tinggi genangan dari catatan desa), dicocokkan dengan muka air model Open-Meteo.`,
                                        );
                                    }}
                                >
                                    Pakai angka ini
                                </Button>
                            </div>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
