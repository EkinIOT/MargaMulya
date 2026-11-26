import { Form, Head } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { FormAksi } from '@/components/admin/form-aksi';
import { Kolom, Pilihan } from '@/components/admin/form-fields';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type BarisData = { label: string; nilai: string };

type Kelompok = {
    id: number;
    kategori: string;
    judul: string;
    satuan: string;
    urutan: number;
    diterbitkan: boolean;
    data_contoh: boolean;
    baris: BarisData[];
};

type BarisForm = BarisData & { kunci: number };

export default function DataDesaForm({
    kelompok,
    kategoriUsul,
}: {
    kelompok: Kelompok | null;
    kategoriUsul: string[];
}) {
    const judul = kelompok ? 'Ubah grafik' : 'Grafik baru';
    const formProps = kelompok
        ? { method: 'put' as const, action: `/admin/data-desa/${kelompok.id}` }
        : { method: 'post' as const, action: '/admin/data-desa' };

    const kunciBerikut = useRef(kelompok?.baris.length ?? 2);
    const [baris, setBaris] = useState<BarisForm[]>(
        kelompok?.baris.length
            ? kelompok.baris.map((b, i) => ({ ...b, kunci: i }))
            : [
                  { kunci: 0, label: '', nilai: '' },
                  { kunci: 1, label: '', nilai: '' },
              ],
    );

    function ubah(kunci: number, perubahan: Partial<BarisData>) {
        setBaris((lama) =>
            lama.map((b) => (b.kunci === kunci ? { ...b, ...perubahan } : b)),
        );
    }

    function tambah() {
        setBaris((lama) => [
            ...lama,
            { kunci: kunciBerikut.current++, label: '', nilai: '' },
        ]);
    }

    function hapus(kunci: number) {
        setBaris((lama) => lama.filter((b) => b.kunci !== kunci));
    }

    return (
        <>
            <Head title={judul} />
            <div className="p-4 md:p-6">
                <Heading
                    title={judul}
                    description="Satu grafik berisi beberapa baris. Setiap baris menjadi satu batang. Persentase dihitung otomatis dari angka."
                />
                <Form {...formProps} className="grid max-w-2xl gap-6">
                    {({ processing, errors }) => (
                        <>
                            <Kolom
                                id="kategori"
                                label="Kategori"
                                hint="Pilih kategori yang ada atau ketik kategori baru. Grafik dengan kategori sama dikelompokkan di satu tombol."
                                error={errors.kategori}
                            >
                                <Input
                                    id="kategori"
                                    name="kategori"
                                    list="daftar-kategori"
                                    maxLength={80}
                                    defaultValue={kelompok?.kategori ?? ''}
                                    required
                                />
                                <datalist id="daftar-kategori">
                                    {kategoriUsul.map((k) => (
                                        <option key={k} value={k} />
                                    ))}
                                </datalist>
                            </Kolom>

                            <Kolom
                                id="judul"
                                label="Judul grafik"
                                error={errors.judul}
                            >
                                <Input
                                    id="judul"
                                    name="judul"
                                    maxLength={150}
                                    defaultValue={kelompok?.judul ?? ''}
                                    placeholder="Penduduk menurut kelompok umur"
                                    required
                                />
                            </Kolom>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Kolom
                                    id="satuan"
                                    label="Satuan"
                                    hint="Misalnya jiwa, orang, hektar, atau unit."
                                    error={errors.satuan}
                                >
                                    <Input
                                        id="satuan"
                                        name="satuan"
                                        maxLength={30}
                                        defaultValue={
                                            kelompok?.satuan ?? 'jiwa'
                                        }
                                        required
                                    />
                                </Kolom>
                                <Kolom
                                    id="urutan"
                                    label="Urutan tampil"
                                    hint="Angka kecil tampil lebih dulu."
                                    error={errors.urutan}
                                >
                                    <Input
                                        id="urutan"
                                        name="urutan"
                                        type="number"
                                        min={0}
                                        step={1}
                                        defaultValue={kelompok?.urutan ?? 0}
                                    />
                                </Kolom>
                            </div>

                            <section className="grid gap-3">
                                <h3 className="font-medium">Baris data</h3>
                                <ul className="grid gap-3">
                                    {baris.map((b, i) => (
                                        <li
                                            key={b.kunci}
                                            className="grid grid-cols-[1fr_8rem_auto] items-start gap-2"
                                        >
                                            <div className="grid gap-1">
                                                <Input
                                                    name={`baris[${i}][label]`}
                                                    aria-label={`Nama baris ${i + 1}`}
                                                    placeholder="Nama, misalnya 0–14"
                                                    maxLength={80}
                                                    value={b.label}
                                                    onChange={(e) =>
                                                        ubah(b.kunci, {
                                                            label: e.target
                                                                .value,
                                                        })
                                                    }
                                                />
                                                {errors[`baris.${i}.label`] && (
                                                    <p className="text-sm text-destructive">
                                                        {
                                                            errors[
                                                                `baris.${i}.label`
                                                            ]
                                                        }
                                                    </p>
                                                )}
                                            </div>
                                            <div className="grid gap-1">
                                                <Input
                                                    name={`baris[${i}][nilai]`}
                                                    aria-label={`Angka baris ${i + 1}`}
                                                    type="number"
                                                    inputMode="decimal"
                                                    min={0}
                                                    step="any"
                                                    placeholder="Angka"
                                                    value={b.nilai}
                                                    onChange={(e) =>
                                                        ubah(b.kunci, {
                                                            nilai: e.target
                                                                .value,
                                                        })
                                                    }
                                                />
                                                {errors[`baris.${i}.nilai`] && (
                                                    <p className="text-sm text-destructive">
                                                        {
                                                            errors[
                                                                `baris.${i}.nilai`
                                                            ]
                                                        }
                                                    </p>
                                                )}
                                            </div>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                aria-label={`Hapus baris ${i + 1}`}
                                                onClick={() => hapus(b.kunci)}
                                            >
                                                <Trash2 />
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                                {errors.baris && (
                                    <p className="text-sm text-destructive">
                                        {errors.baris}
                                    </p>
                                )}
                                <div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={tambah}
                                        disabled={baris.length >= 30}
                                    >
                                        <Plus />
                                        Tambah baris
                                    </Button>
                                </div>
                            </section>

                            <div className="grid gap-4 rounded-lg border p-4">
                                <Pilihan
                                    name="diterbitkan"
                                    label="Tampilkan di Informasi Desa"
                                    hint="Hilangkan centang untuk menyembunyikan grafik tanpa menghapusnya."
                                    defaultChecked={
                                        kelompok?.diterbitkan ?? true
                                    }
                                />
                                <Pilihan
                                    name="data_contoh"
                                    label="Tandai Data Contoh"
                                    hint="Hilangkan centang setelah angkanya berasal dari data resmi Desa Marga Mulya."
                                    defaultChecked={
                                        kelompok?.data_contoh ?? false
                                    }
                                />
                            </div>

                            <FormAksi
                                processing={processing}
                                batalHref="/admin/data-desa"
                            />
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

DataDesaForm.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Data desa', href: '/admin/data-desa' },
    ],
};
