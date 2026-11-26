import { Form, Head } from '@inertiajs/react';
import { DaftarFoto } from '@/components/admin/daftar-foto';
import type { FotoKegiatan } from '@/components/admin/daftar-foto';
import { FormAksi } from '@/components/admin/form-aksi';
import { Kolom, Pilihan, PilihanDaftar } from '@/components/admin/form-fields';
import Heading from '@/components/heading';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type Kegiatan = {
    id: number;
    judul: string;
    bidang: string;
    lokasi: string | null;
    deskripsi: string | null;
    sumber_dana: string | null;
    anggaran: number;
    realisasi: number;
    status: string;
    mulai: string | null;
    selesai: string | null;
    diterbitkan: boolean;
    data_contoh: boolean;
    foto: FotoKegiatan[];
};

const NAMA_STATUS: Record<string, string> = {
    direncanakan: 'Direncanakan',
    berjalan: 'Berjalan',
    selesai: 'Selesai',
};

export default function KegiatanForm({
    kegiatan,
    bidang,
    status,
    tahap,
}: {
    kegiatan: Kegiatan | null;
    bidang: string[];
    status: string[];
    tahap: string[];
}) {
    const judul = kegiatan ? 'Ubah kegiatan' : 'Kegiatan baru';
    const formProps = kegiatan
        ? { method: 'put' as const, action: `/admin/kegiatan/${kegiatan.id}` }
        : { method: 'post' as const, action: '/admin/kegiatan' };

    return (
        <>
            <Head title={judul} />
            <div className="p-4 md:p-6">
                <Heading
                    title={judul}
                    description="Isi data kegiatan, lalu unggah foto sebelum, saat, dan sesudah pengerjaan sebagai bukti."
                />
                <Form {...formProps} className="grid max-w-2xl gap-6">
                    {({ processing, errors }) => (
                        <>
                            <Kolom
                                id="judul"
                                label="Nama kegiatan"
                                error={errors.judul}
                            >
                                <Input
                                    id="judul"
                                    name="judul"
                                    maxLength={150}
                                    defaultValue={kegiatan?.judul ?? ''}
                                    required
                                />
                            </Kolom>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Kolom
                                    id="bidang"
                                    label="Bidang"
                                    error={errors.bidang}
                                >
                                    <PilihanDaftar
                                        id="bidang"
                                        name="bidang"
                                        options={bidang}
                                        defaultValue={kegiatan?.bidang}
                                    />
                                </Kolom>
                                <Kolom
                                    id="lokasi"
                                    label="Lokasi"
                                    error={errors.lokasi}
                                >
                                    <Input
                                        id="lokasi"
                                        name="lokasi"
                                        maxLength={150}
                                        defaultValue={kegiatan?.lokasi ?? ''}
                                    />
                                </Kolom>
                            </div>

                            <Kolom
                                id="deskripsi"
                                label="Uraian kegiatan"
                                hint="Apa yang dikerjakan dan untuk siapa manfaatnya."
                                error={errors.deskripsi}
                            >
                                <Textarea
                                    id="deskripsi"
                                    name="deskripsi"
                                    rows={4}
                                    maxLength={2000}
                                    defaultValue={kegiatan?.deskripsi ?? ''}
                                />
                            </Kolom>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Kolom
                                    id="anggaran"
                                    label="Anggaran (Rp)"
                                    hint="Angka bulat tanpa titik atau koma."
                                    error={errors.anggaran}
                                >
                                    <Input
                                        id="anggaran"
                                        name="anggaran"
                                        type="number"
                                        min={0}
                                        step={1}
                                        defaultValue={kegiatan?.anggaran ?? 0}
                                        required
                                    />
                                </Kolom>
                                <Kolom
                                    id="realisasi"
                                    label="Realisasi (Rp)"
                                    hint="Yang sudah dibelanjakan. Tidak boleh melebihi anggaran."
                                    error={errors.realisasi}
                                >
                                    <Input
                                        id="realisasi"
                                        name="realisasi"
                                        type="number"
                                        min={0}
                                        step={1}
                                        defaultValue={kegiatan?.realisasi ?? 0}
                                        required
                                    />
                                </Kolom>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <Kolom
                                    id="status"
                                    label="Status"
                                    error={errors.status}
                                >
                                    <select
                                        id="status"
                                        name="status"
                                        defaultValue={
                                            kegiatan?.status ?? status[0]
                                        }
                                        className="h-9 w-full rounded-md border border-input bg-transparent px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm"
                                    >
                                        {status.map((s) => (
                                            <option key={s} value={s}>
                                                {NAMA_STATUS[s] ?? s}
                                            </option>
                                        ))}
                                    </select>
                                </Kolom>
                                <Kolom
                                    id="mulai"
                                    label="Mulai"
                                    error={errors.mulai}
                                >
                                    <Input
                                        id="mulai"
                                        name="mulai"
                                        type="date"
                                        defaultValue={kegiatan?.mulai ?? ''}
                                    />
                                </Kolom>
                                <Kolom
                                    id="selesai"
                                    label="Selesai"
                                    error={errors.selesai}
                                >
                                    <Input
                                        id="selesai"
                                        name="selesai"
                                        type="date"
                                        defaultValue={kegiatan?.selesai ?? ''}
                                    />
                                </Kolom>
                            </div>

                            <Kolom
                                id="sumber_dana"
                                label="Sumber dana"
                                hint="Misalnya Dana Desa, Alokasi Dana Desa, atau Pendapatan Asli Desa."
                                error={errors.sumber_dana}
                            >
                                <Input
                                    id="sumber_dana"
                                    name="sumber_dana"
                                    maxLength={100}
                                    defaultValue={kegiatan?.sumber_dana ?? ''}
                                />
                            </Kolom>

                            <section className="grid gap-3">
                                <h3 className="font-medium">
                                    Foto dokumentasi
                                </h3>
                                <DaftarFoto
                                    awal={kegiatan?.foto ?? []}
                                    tahap={tahap}
                                    galat={Object.entries(errors)
                                        .filter(([k]) => k.startsWith('foto'))
                                        .map(([, v]) => v)}
                                />
                            </section>

                            <div className="grid gap-4 rounded-lg border p-4">
                                <Pilihan
                                    name="diterbitkan"
                                    label="Tampilkan di Transparansi"
                                    hint="Hilangkan centang untuk menyembunyikan kegiatan tanpa menghapusnya."
                                    defaultChecked={
                                        kegiatan?.diterbitkan ?? true
                                    }
                                />
                                <Pilihan
                                    name="data_contoh"
                                    label="Tandai Data Contoh"
                                    hint="Hilangkan centang setelah angka dan foto berasal dari kegiatan nyata Desa Marga Mulya."
                                    defaultChecked={
                                        kegiatan?.data_contoh ?? false
                                    }
                                />
                            </div>

                            <FormAksi
                                processing={processing}
                                batalHref="/admin/kegiatan"
                            />
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

KegiatanForm.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Kegiatan dan bukti', href: '/admin/kegiatan' },
    ],
};
