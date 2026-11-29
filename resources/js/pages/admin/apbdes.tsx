import { Form, Head } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { useRef, useState } from 'react';
import { FormAksi } from '@/components/admin/form-aksi';
import { Kolom, Pilihan } from '@/components/admin/form-fields';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

type Baris = {
    label: string;
    anggaran: string;
    realisasi: string;
    jenis: string;
};

type Kelompok = {
    id: 'pendapatan' | 'belanja' | 'pembiayaan';
    judul: string;
    keterangan: string;
    baris: Baris[];
};

type Apbdes = {
    tahun: string;
    per: string;
    contoh: boolean;
    kelompok: Kelompok[];
};

type BarisDenganId = Baris & { kunci: number };

const selectClass =
    'h-9 w-full rounded-md border border-input bg-transparent px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm';

/** Daftar baris satu kelompok. Baris bisa ditambah dan dihapus; urutan tampil mengikuti urutan di sini. */
function DaftarBaris({
    kelompok,
    errors,
    mulai,
}: {
    kelompok: Kelompok;
    errors: Record<string, string>;
    mulai: number;
}) {
    const hitung = useRef(mulai);
    const [baris, setBaris] = useState<BarisDenganId[]>(() =>
        kelompok.baris.map((b, i) => ({ ...b, kunci: mulai + i })),
    );
    hitung.current = Math.max(hitung.current, mulai + kelompok.baris.length);
    const pembiayaan = kelompok.id === 'pembiayaan';

    function tambah() {
        hitung.current += 1;
        setBaris((lama) => [
            ...lama,
            {
                kunci: hitung.current,
                label: '',
                anggaran: '0',
                realisasi: '0',
                jenis: 'penerimaan',
            },
        ]);
    }

    return (
        <section className="grid gap-4">
            <div>
                <h3 className="font-medium">{kelompok.judul}</h3>
                <p className="text-sm text-muted-foreground">
                    {kelompok.keterangan}. Isi dalam rupiah penuh tanpa titik,
                    misalnya 120000000.
                </p>
            </div>

            <div className="grid gap-4">
                {baris.map((b, i) => {
                    const nama = `${kelompok.id}[${i}]`;
                    const galat = (kolom: string) =>
                        errors[`${kelompok.id}.${i}.${kolom}`];

                    return (
                        <div
                            key={b.kunci}
                            className="grid gap-3 rounded-md border p-3 md:grid-cols-12 md:items-start"
                        >
                            <div
                                className={
                                    pembiayaan
                                        ? 'md:col-span-4'
                                        : 'md:col-span-5'
                                }
                            >
                                <Kolom
                                    id={`${kelompok.id}-${b.kunci}-label`}
                                    label="Nama baris"
                                    error={galat('label')}
                                >
                                    <Input
                                        id={`${kelompok.id}-${b.kunci}-label`}
                                        name={`${nama}[label]`}
                                        maxLength={120}
                                        defaultValue={b.label}
                                        required
                                    />
                                </Kolom>
                            </div>
                            {pembiayaan && (
                                <div className="md:col-span-2">
                                    <Kolom
                                        id={`${kelompok.id}-${b.kunci}-jenis`}
                                        label="Jenis"
                                        error={galat('jenis')}
                                    >
                                        <select
                                            id={`${kelompok.id}-${b.kunci}-jenis`}
                                            name={`${nama}[jenis]`}
                                            defaultValue={b.jenis}
                                            className={selectClass}
                                        >
                                            <option value="penerimaan">
                                                Penerimaan
                                            </option>
                                            <option value="pengeluaran">
                                                Pengeluaran
                                            </option>
                                        </select>
                                    </Kolom>
                                </div>
                            )}
                            <div className="md:col-span-3">
                                <Kolom
                                    id={`${kelompok.id}-${b.kunci}-anggaran`}
                                    label="Anggaran (Rp)"
                                    error={galat('anggaran')}
                                >
                                    <Input
                                        id={`${kelompok.id}-${b.kunci}-anggaran`}
                                        name={`${nama}[anggaran]`}
                                        type="number"
                                        inputMode="numeric"
                                        min={0}
                                        step={1}
                                        defaultValue={b.anggaran}
                                        required
                                    />
                                </Kolom>
                            </div>
                            <div className="md:col-span-3">
                                <Kolom
                                    id={`${kelompok.id}-${b.kunci}-realisasi`}
                                    label="Realisasi (Rp)"
                                    error={galat('realisasi')}
                                >
                                    <Input
                                        id={`${kelompok.id}-${b.kunci}-realisasi`}
                                        name={`${nama}[realisasi]`}
                                        type="number"
                                        inputMode="numeric"
                                        min={0}
                                        step={1}
                                        defaultValue={b.realisasi}
                                        required
                                    />
                                </Kolom>
                            </div>
                            <div className="flex md:col-span-1 md:justify-end md:pt-7">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Hapus baris ${b.label || i + 1}`}
                                    disabled={baris.length === 1}
                                    onClick={() =>
                                        setBaris((lama) =>
                                            lama.filter(
                                                (x) => x.kunci !== b.kunci,
                                            ),
                                        )
                                    }
                                >
                                    <Trash2 />
                                </Button>
                            </div>
                        </div>
                    );
                })}
            </div>

            <InputError message={errors[kelompok.id]} />
            <div>
                <Button type="button" variant="outline" onClick={tambah}>
                    <Plus />
                    Tambah baris
                </Button>
            </div>
        </section>
    );
}

export default function ApbdesAdmin({ apbdes }: { apbdes: Apbdes }) {
    return (
        <>
            <Head title="APBDes" />
            <div className="p-4 md:p-6">
                <Heading
                    title="APBDes (halaman Transparansi)"
                    description="Anggaran dan realisasi desa yang tampil di halaman Transparansi. Persentase dan warna status dihitung otomatis dari angka yang diisi."
                />
                <Form
                    method="put"
                    action="/admin/apbdes"
                    className="grid max-w-4xl gap-8"
                >
                    {({ processing, errors }) => (
                        <>
                            <section className="grid gap-6 md:grid-cols-2">
                                <Kolom
                                    id="tahun"
                                    label="Tahun anggaran"
                                    error={errors.tahun}
                                >
                                    <Input
                                        id="tahun"
                                        name="tahun"
                                        type="number"
                                        min={2000}
                                        max={2100}
                                        defaultValue={apbdes.tahun}
                                        required
                                    />
                                </Kolom>
                                <Kolom
                                    id="per"
                                    label="Posisi per tanggal"
                                    hint="Tanggal laporan realisasi terakhir, misalnya 31 Oktober 2026."
                                    error={errors.per}
                                >
                                    <Input
                                        id="per"
                                        name="per"
                                        maxLength={40}
                                        defaultValue={apbdes.per}
                                        required
                                    />
                                </Kolom>
                                <div className="md:col-span-2">
                                    <Pilihan
                                        name="contoh"
                                        label="Angka ini masih Data Contoh"
                                        hint="Dicentang: halaman Transparansi menampilkan lencana Data Contoh. Hilangkan centang setelah angkanya diganti dengan APBDes Desa Marga Mulya yang sebenarnya."
                                        defaultChecked={apbdes.contoh}
                                    />
                                </div>
                            </section>

                            {apbdes.kelompok.map((kelompok, i) => (
                                <DaftarBaris
                                    key={kelompok.id}
                                    kelompok={kelompok}
                                    errors={errors}
                                    mulai={i * 1000}
                                />
                            ))}

                            <FormAksi
                                lengket
                                processing={processing}
                                batalHref="/admin"
                            />
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

ApbdesAdmin.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'APBDes', href: '/admin/apbdes' },
    ],
};
