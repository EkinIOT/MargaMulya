import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import { EditorPerangkat } from '@/components/admin/editor-perangkat';
import { FormAksi } from '@/components/admin/form-aksi';
import { Kolom, Pilihan } from '@/components/admin/form-fields';
import { UnggahPotret } from '@/components/admin/unggah-potret';
import Heading from '@/components/heading';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type Profil = {
    sambutan_naskah: string;
    sambutan_nama: string;
    sambutan_data_contoh: boolean;
    sambutan_media_id: number | null;
    visi: string;
    visi_data_contoh: boolean;
    misi: string;
    sejarah_naskah: string;
    sejarah_timeline: string;
    perangkat: string;
    jam_pelayanan: string;
};

export default function ProfilAdmin({ profil }: { profil: Profil }) {
    const [fotoKades, setFotoKades] = useState<number | null>(
        profil.sambutan_media_id,
    );

    return (
        <>
            <Head title="Profil desa" />
            <div className="p-4 md:p-6">
                <Heading
                    title="Profil desa"
                    description="Sambutan, visi, misi, sejarah, perangkat desa, dan jam pelayanan. Tampil di halaman Profil Desa dan Beranda."
                />
                <Form
                    method="put"
                    action="/admin/profil"
                    className="grid max-w-2xl gap-8"
                >
                    {({ processing, errors }) => (
                        <>
                            <section className="grid gap-6">
                                <h3 className="font-medium">
                                    Sambutan Kepala Desa
                                </h3>
                                <Kolom
                                    id="sambutan_foto"
                                    label="Foto Kepala Desa"
                                    hint="Boleh dikosongkan. Situs menampilkan siluet dan catatan foto menyusul. Foto dikecilkan otomatis sebelum diunggah."
                                    error={errors.sambutan_media_id}
                                >
                                    <input
                                        type="hidden"
                                        name="sambutan_media_id"
                                        value={fotoKades ?? ''}
                                    />
                                    <UnggahPotret
                                        mediaId={fotoKades}
                                        onUbah={setFotoKades}
                                        label="Foto Kepala Desa"
                                        ukuran="size-24"
                                    />
                                </Kolom>
                                <Kolom
                                    id="sambutan_naskah"
                                    label="Naskah sambutan"
                                    hint="Pisahkan paragraf dengan satu baris kosong. Kosongkan bila belum ada, situs akan menampilkan catatan bahwa sambutan menyusul."
                                    error={errors.sambutan_naskah}
                                >
                                    <Textarea
                                        id="sambutan_naskah"
                                        name="sambutan_naskah"
                                        rows={10}
                                        maxLength={4000}
                                        defaultValue={profil.sambutan_naskah}
                                    />
                                </Kolom>
                                <Kolom
                                    id="sambutan_nama"
                                    label="Nama Kepala Desa"
                                    hint="Boleh dikosongkan. Situs menampilkan jabatan saja."
                                    error={errors.sambutan_nama}
                                >
                                    <Input
                                        id="sambutan_nama"
                                        name="sambutan_nama"
                                        maxLength={100}
                                        defaultValue={profil.sambutan_nama}
                                    />
                                </Kolom>
                                <div className="rounded-lg border p-4">
                                    <Pilihan
                                        name="sambutan_data_contoh"
                                        label="Tandai Data Contoh"
                                        hint="Hilangkan centang setelah sambutan resmi dari Kepala Desa."
                                        defaultChecked={
                                            profil.sambutan_data_contoh
                                        }
                                    />
                                </div>
                            </section>

                            <section className="grid gap-6">
                                <h3 className="font-medium">Visi dan misi</h3>
                                <Kolom
                                    id="visi"
                                    label="Visi"
                                    error={errors.visi}
                                >
                                    <Textarea
                                        id="visi"
                                        name="visi"
                                        rows={3}
                                        maxLength={500}
                                        defaultValue={profil.visi}
                                        required
                                    />
                                </Kolom>
                                <Kolom
                                    id="misi"
                                    label="Misi"
                                    hint="Satu misi per baris."
                                    error={errors.misi}
                                >
                                    <Textarea
                                        id="misi"
                                        name="misi"
                                        rows={6}
                                        maxLength={2000}
                                        defaultValue={profil.misi}
                                        required
                                    />
                                </Kolom>
                                <div className="rounded-lg border p-4">
                                    <Pilihan
                                        name="visi_data_contoh"
                                        label="Tandai Data Contoh"
                                        hint="Hilangkan centang setelah visi dan misi resmi dari Pemerintah Desa."
                                        defaultChecked={profil.visi_data_contoh}
                                    />
                                </div>
                            </section>

                            <section className="grid gap-6">
                                <h3 className="font-medium">Sejarah desa</h3>
                                <Kolom
                                    id="sejarah_naskah"
                                    label="Naskah sejarah"
                                    hint="Fokus pada sejarah terbentuknya desa. Pisahkan paragraf dengan satu baris kosong. Kosongkan bila belum ada, situs akan menampilkan catatan bahwa naskah menyusul."
                                    error={errors.sejarah_naskah}
                                >
                                    <Textarea
                                        id="sejarah_naskah"
                                        name="sejarah_naskah"
                                        rows={10}
                                        maxLength={8000}
                                        defaultValue={profil.sejarah_naskah}
                                    />
                                </Kolom>
                                <Kolom
                                    id="sejarah_timeline"
                                    label="Tonggak dan catatan kegiatan"
                                    hint="Satu catatan per baris, format: tanggal | judul | sumber. Contoh: 15 Agustus 2026 | Greener Day | TFI"
                                    error={errors.sejarah_timeline}
                                >
                                    <Textarea
                                        id="sejarah_timeline"
                                        name="sejarah_timeline"
                                        rows={6}
                                        maxLength={4000}
                                        defaultValue={profil.sejarah_timeline}
                                        className="font-mono"
                                    />
                                </Kolom>
                            </section>

                            <section className="grid gap-6">
                                <h3 className="font-medium">Perangkat desa</h3>
                                <Kolom
                                    id="perangkat"
                                    label="Susunan perangkat"
                                    hint="Isi per jabatan, lengkap dengan foto bila ada. Nama dan foto boleh dikosongkan. Jabatan dengan kelompok yang sama tampil dalam satu kolom. Kelompok pertama (misalnya Pimpinan) tampil di puncak bagan, jabatan pertamanya Kepala Desa."
                                    error={errors.perangkat}
                                >
                                    <EditorPerangkat awal={profil.perangkat} />
                                </Kolom>
                            </section>

                            <section className="grid gap-6">
                                <h3 className="font-medium">
                                    Jam pelayanan kantor
                                </h3>
                                <Kolom
                                    id="jam_pelayanan"
                                    label="Jam pelayanan"
                                    hint="Satu baris per hari atau rentang hari, format: hari | jam. Contoh: Senin – Jumat | 08.00 – 15.00 WIB. Kosongkan bila belum dikonfirmasi."
                                    error={errors.jam_pelayanan}
                                >
                                    <Textarea
                                        id="jam_pelayanan"
                                        name="jam_pelayanan"
                                        rows={4}
                                        maxLength={1000}
                                        defaultValue={profil.jam_pelayanan}
                                        className="font-mono"
                                    />
                                </Kolom>
                            </section>

                            <FormAksi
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

ProfilAdmin.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Profil desa', href: '/admin/profil' },
    ],
};
