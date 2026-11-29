import { Form, Head } from '@inertiajs/react';
import { FormAksi } from '@/components/admin/form-aksi';
import {
    Bagian,
    Kolom,
    Pilihan,
    PilihanKunci,
} from '@/components/admin/form-fields';
import { PilihTitik } from '@/components/admin/pilih-titik';
import Heading from '@/components/heading';
import { Input } from '@/components/ui/input';

type Titik = {
    id: number;
    nama: string;
    kategori: string;
    keterangan: string | null;
    alamat: string | null;
    lintang: string;
    bujur: string;
    jam: string | null;
    urutan: number;
    diterbitkan: boolean;
    data_contoh: boolean;
};

export default function TitikPetaForm({
    titik,
    kategori,
}: {
    titik: Titik | null;
    kategori: { value: string; label: string }[];
}) {
    const judul = titik ? 'Ubah titik' : 'Titik baru';
    const formProps = titik
        ? { method: 'put' as const, action: `/admin/titik-peta/${titik.id}` }
        : { method: 'post' as const, action: '/admin/titik-peta' };

    return (
        <>
            <Head title={judul} />
            <div className="p-4 md:p-6">
                <Heading
                    title={judul}
                    description="Tandai tempatnya di peta, lalu isi nama dan kategori. Isi hanya yang sudah pasti benar."
                />
                <Form {...formProps} className="grid max-w-3xl gap-6">
                    {({ processing, errors }) => (
                        <>
                            <Bagian
                                nomor={1}
                                judul="Tempat"
                                penjelasan="Nama dan jenis tempat."
                            >
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Kolom
                                        id="nama"
                                        label="Nama tempat"
                                        wajib
                                        error={errors.nama}
                                    >
                                        <Input
                                            id="nama"
                                            name="nama"
                                            maxLength={120}
                                            defaultValue={titik?.nama ?? ''}
                                            required
                                        />
                                    </Kolom>
                                    <Kolom
                                        id="kategori"
                                        label="Kategori"
                                        wajib
                                        hint="Titik evakuasi dipakai peta untuk menunjukkan tujuan saat zona rob berbahaya."
                                        error={errors.kategori}
                                    >
                                        <PilihanKunci
                                            id="kategori"
                                            name="kategori"
                                            options={kategori}
                                            defaultValue={titik?.kategori}
                                        />
                                    </Kolom>
                                </div>
                                <Kolom
                                    id="keterangan"
                                    label="Keterangan"
                                    wajib={false}
                                    hint="Satu atau dua kalimat. Maksimal 300 huruf."
                                    error={errors.keterangan}
                                >
                                    <Input
                                        id="keterangan"
                                        name="keterangan"
                                        maxLength={300}
                                        defaultValue={titik?.keterangan ?? ''}
                                    />
                                </Kolom>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Kolom
                                        id="alamat"
                                        label="Alamat atau patokan"
                                        wajib={false}
                                        error={errors.alamat}
                                    >
                                        <Input
                                            id="alamat"
                                            name="alamat"
                                            maxLength={200}
                                            defaultValue={titik?.alamat ?? ''}
                                        />
                                    </Kolom>
                                    <Kolom
                                        id="jam"
                                        label="Jam buka"
                                        wajib={false}
                                        error={errors.jam}
                                    >
                                        <Input
                                            id="jam"
                                            name="jam"
                                            maxLength={120}
                                            defaultValue={titik?.jam ?? ''}
                                        />
                                    </Kolom>
                                </div>
                            </Bagian>

                            <Bagian
                                nomor={2}
                                judul="Lokasi di peta"
                                penjelasan="Wajib. Titik tanpa lokasi tidak bisa tampil di peta."
                            >
                                <PilihTitik
                                    lintangAwal={titik?.lintang ?? null}
                                    bujurAwal={titik?.bujur ?? null}
                                    galat={{
                                        lintang: errors.lintang,
                                        bujur: errors.bujur,
                                    }}
                                />
                            </Bagian>

                            <Bagian
                                nomor={3}
                                judul="Publikasi"
                                penjelasan="Atur apakah dan bagaimana titik tampil di situs."
                            >
                                <div className="grid gap-4">
                                    <Pilihan
                                        name="diterbitkan"
                                        label="Tampilkan di situs"
                                        hint="Hilangkan centang untuk menyembunyikan titik tanpa menghapusnya."
                                        defaultChecked={
                                            titik?.diterbitkan ?? true
                                        }
                                    />
                                    <Pilihan
                                        name="data_contoh"
                                        label="Tandai sebagai Data Contoh"
                                        hint="Hilangkan centang bila lokasinya sudah dikonfirmasi Pemerintah Desa."
                                        defaultChecked={
                                            titik?.data_contoh ?? true
                                        }
                                    />
                                </div>
                                <Kolom
                                    id="urutan"
                                    label="Urutan"
                                    wajib
                                    hint="Angka kecil tampil lebih dulu dalam daftar."
                                    error={errors.urutan}
                                >
                                    <Input
                                        id="urutan"
                                        name="urutan"
                                        type="number"
                                        min={0}
                                        max={9999}
                                        defaultValue={titik?.urutan ?? 0}
                                        required
                                        className="max-w-40"
                                    />
                                </Kolom>
                            </Bagian>

                            <FormAksi
                                processing={processing}
                                batalHref="/admin/titik-peta"
                                lengket
                            />
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

TitikPetaForm.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Titik di Peta Desa', href: '/admin/titik-peta' },
        { title: 'Formulir titik', href: '#' },
    ],
};
