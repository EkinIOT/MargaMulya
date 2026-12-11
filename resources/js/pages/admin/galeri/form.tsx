import { Form, Head } from '@inertiajs/react';
import { FormAksi } from '@/components/admin/form-aksi';
import {
    Kolom,
    Pilihan,
    PilihanDaftar,
} from '@/components/admin/form-fields';
import { PilihFoto } from '@/components/admin/pilih-foto';
import Heading from '@/components/heading';
import { Input } from '@/components/ui/input';

type Foto = {
    id: number;
    media_id: number | null;
    gambar: string | null;
    kategori: string;
    keterangan: string;
    urutan: number;
    diterbitkan: boolean;
};

export default function GaleriForm({
    foto,
    kategori,
}: {
    foto: Foto | null;
    kategori: string[];
}) {
    const judul = foto ? 'Ubah foto' : 'Foto baru';
    const formProps = foto
        ? { method: 'put' as const, action: `/admin/galeri/${foto.id}` }
        : { method: 'post' as const, action: '/admin/galeri' };

    return (
        <>
            <Head title={judul} />
            <div className="p-4 md:p-6">
                <Heading
                    title={judul}
                    description="Foto tampil di halaman Galeri dan bisa diperbesar oleh pengunjung."
                />
                <Form {...formProps} className="grid max-w-2xl gap-6">
                    {({ processing, errors }) => (
                        <>
                            <Kolom
                                id="gambar"
                                label="Foto"
                                error={errors.media_id ?? errors.gambar}
                            >
                                <PilihFoto
                                    mediaIdAwal={foto?.media_id ?? null}
                                    gambarAwal={foto?.gambar ?? null}
                                />
                            </Kolom>

                            <Kolom
                                id="keterangan"
                                label="Keterangan"
                                hint="Satu kalimat yang menjelaskan isi foto."
                                error={errors.keterangan}
                            >
                                <Input
                                    id="keterangan"
                                    name="keterangan"
                                    maxLength={150}
                                    defaultValue={foto?.keterangan ?? ''}
                                    required
                                />
                            </Kolom>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Kolom
                                    id="kategori"
                                    label="Kategori"
                                    error={errors.kategori}
                                >
                                    <PilihanDaftar
                                        id="kategori"
                                        name="kategori"
                                        options={kategori}
                                        defaultValue={foto?.kategori}
                                    />
                                </Kolom>
                                <Kolom
                                    id="urutan"
                                    label="Urutan"
                                    hint="Angka kecil tampil lebih dulu."
                                    error={errors.urutan}
                                >
                                    <Input
                                        id="urutan"
                                        name="urutan"
                                        type="number"
                                        min={0}
                                        max={9999}
                                        defaultValue={foto?.urutan ?? 0}
                                        required
                                    />
                                </Kolom>
                            </div>

                            <div className="rounded-lg border p-4">
                                <Pilihan
                                    name="diterbitkan"
                                    label="Tampilkan di galeri"
                                    hint="Hilangkan centang untuk menyembunyikan foto tanpa menghapusnya."
                                    defaultChecked={foto?.diterbitkan ?? true}
                                />
                            </div>

                            <FormAksi
                                processing={processing}
                                batalHref="/admin/galeri"
                            />
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

GaleriForm.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Galeri foto', href: '/admin/galeri' },
    ],
};
