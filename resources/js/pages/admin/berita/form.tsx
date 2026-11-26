import { Form, Head } from '@inertiajs/react';
import { FormAksi } from '@/components/admin/form-aksi';
import {
    Kolom,
    PilihGambar,
    Pilihan,
    PilihanDaftar,
} from '@/components/admin/form-fields';
import Heading from '@/components/heading';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type Berita = {
    id: number;
    judul: string;
    kategori: string;
    tanggal: string;
    ringkasan: string;
    isi: string;
    sumber: string;
    gambar: string;
    diterbitkan: boolean;
    data_contoh: boolean;
};

export default function BeritaForm({
    berita,
    kategori,
}: {
    berita: Berita | null;
    kategori: string[];
}) {
    const judul = berita ? 'Ubah berita' : 'Berita baru';
    const formProps = berita
        ? { method: 'put' as const, action: `/admin/berita/${berita.id}` }
        : { method: 'post' as const, action: '/admin/berita' };

    return (
        <>
            <Head title={judul} />
            <div className="p-4 md:p-6">
                <Heading
                    title={judul}
                    description="Berita bisa dibuka dari daftar berita di Informasi Desa."
                />
                <Form {...formProps} className="grid max-w-2xl gap-6">
                    {({ processing, errors }) => (
                        <>
                            <Kolom
                                id="judul"
                                label="Judul"
                                error={errors.judul}
                            >
                                <Input
                                    id="judul"
                                    name="judul"
                                    maxLength={150}
                                    defaultValue={berita?.judul ?? ''}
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
                                        defaultValue={berita?.kategori}
                                    />
                                </Kolom>
                                <Kolom
                                    id="tanggal"
                                    label="Tanggal"
                                    error={errors.tanggal}
                                >
                                    <Input
                                        id="tanggal"
                                        name="tanggal"
                                        type="date"
                                        defaultValue={
                                            berita?.tanggal ??
                                            new Date().toLocaleDateString(
                                                'en-CA',
                                            )
                                        }
                                        required
                                    />
                                </Kolom>
                            </div>

                            <Kolom
                                id="ringkasan"
                                label="Ringkasan"
                                hint="Satu atau dua kalimat. Tampil di daftar berita. Maksimal 300 karakter."
                                error={errors.ringkasan}
                            >
                                <Textarea
                                    id="ringkasan"
                                    name="ringkasan"
                                    rows={3}
                                    maxLength={300}
                                    defaultValue={berita?.ringkasan ?? ''}
                                    required
                                />
                            </Kolom>

                            <Kolom
                                id="isi"
                                label="Isi berita"
                                hint="Pisahkan paragraf dengan satu baris kosong. Maksimal 5.000 karakter."
                                error={errors.isi}
                            >
                                <Textarea
                                    id="isi"
                                    name="isi"
                                    rows={10}
                                    maxLength={5000}
                                    defaultValue={berita?.isi ?? ''}
                                    required
                                />
                            </Kolom>

                            <Kolom
                                id="sumber"
                                label="Sumber"
                                hint="Siapa yang mengadakan kegiatan atau menerbitkan informasinya."
                                error={errors.sumber}
                            >
                                <Input
                                    id="sumber"
                                    name="sumber"
                                    maxLength={150}
                                    defaultValue={berita?.sumber ?? ''}
                                    required
                                />
                            </Kolom>

                            <Kolom
                                id="gambar"
                                label="Foto"
                                error={errors.gambar}
                            >
                                <PilihGambar
                                    id="gambar"
                                    name="gambar"
                                    defaultValue={berita?.gambar}
                                />
                            </Kolom>

                            <div className="grid gap-5 rounded-lg border p-4">
                                <Pilihan
                                    name="diterbitkan"
                                    label="Terbitkan"
                                    hint="Hilangkan centang untuk menyimpan sebagai draf."
                                    defaultChecked={berita?.diterbitkan ?? true}
                                />
                                <Pilihan
                                    name="data_contoh"
                                    label="Tandai Data Contoh"
                                    hint="Hilangkan centang bila isinya resmi dan terverifikasi."
                                    defaultChecked={berita?.data_contoh ?? true}
                                />
                            </div>

                            <FormAksi
                                processing={processing}
                                batalHref="/admin/berita"
                            />
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

BeritaForm.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Berita', href: '/admin/berita' },
    ],
};
