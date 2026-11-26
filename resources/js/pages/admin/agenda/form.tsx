import { Form, Head } from '@inertiajs/react';
import { FormAksi } from '@/components/admin/form-aksi';
import { Kolom, Pilihan, PilihanDaftar } from '@/components/admin/form-fields';
import Heading from '@/components/heading';
import { Input } from '@/components/ui/input';

type Agenda = {
    id: number;
    judul: string;
    tanggal: string;
    waktu: string;
    tempat: string;
    kategori: string;
    diterbitkan: boolean;
    data_contoh: boolean;
};

export default function AgendaForm({
    agenda,
    kategori,
}: {
    agenda: Agenda | null;
    kategori: string[];
}) {
    const judul = agenda ? 'Ubah agenda' : 'Agenda baru';
    const formProps = agenda
        ? { method: 'put' as const, action: `/admin/agenda/${agenda.id}` }
        : { method: 'post' as const, action: '/admin/agenda' };

    return (
        <>
            <Head title={judul} />
            <div className="p-4 md:p-6">
                <Heading
                    title={judul}
                    description="Jadwal kegiatan desa yang tampil untuk warga."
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
                                    defaultValue={agenda?.judul ?? ''}
                                    required
                                />
                            </Kolom>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Kolom
                                    id="tanggal"
                                    label="Tanggal"
                                    error={errors.tanggal}
                                >
                                    <Input
                                        id="tanggal"
                                        name="tanggal"
                                        type="date"
                                        defaultValue={agenda?.tanggal ?? ''}
                                        required
                                    />
                                </Kolom>
                                <Kolom
                                    id="waktu"
                                    label="Waktu"
                                    hint="Contoh: 08.00 – 11.00 WIB"
                                    error={errors.waktu}
                                >
                                    <Input
                                        id="waktu"
                                        name="waktu"
                                        maxLength={60}
                                        defaultValue={agenda?.waktu ?? ''}
                                        required
                                    />
                                </Kolom>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Kolom
                                    id="tempat"
                                    label="Tempat"
                                    error={errors.tempat}
                                >
                                    <Input
                                        id="tempat"
                                        name="tempat"
                                        maxLength={120}
                                        defaultValue={agenda?.tempat ?? ''}
                                        required
                                    />
                                </Kolom>
                                <Kolom
                                    id="kategori"
                                    label="Kategori"
                                    error={errors.kategori}
                                >
                                    <PilihanDaftar
                                        id="kategori"
                                        name="kategori"
                                        options={kategori}
                                        defaultValue={agenda?.kategori}
                                    />
                                </Kolom>
                            </div>

                            <div className="grid gap-5 rounded-lg border p-4">
                                <Pilihan
                                    name="diterbitkan"
                                    label="Terbitkan"
                                    hint="Hilangkan centang untuk menyimpan sebagai draf."
                                    defaultChecked={agenda?.diterbitkan ?? true}
                                />
                                <Pilihan
                                    name="data_contoh"
                                    label="Tandai Data Contoh"
                                    hint="Hilangkan centang bila jadwalnya resmi dari Pemerintah Desa."
                                    defaultChecked={agenda?.data_contoh ?? true}
                                />
                            </div>

                            <FormAksi
                                processing={processing}
                                batalHref="/admin/agenda"
                            />
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

AgendaForm.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Agenda', href: '/admin/agenda' },
    ],
};
