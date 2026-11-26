import { Form, Head } from '@inertiajs/react';
import { FormAksi } from '@/components/admin/form-aksi';
import {
    Kolom,
    Pilihan,
    PilihanDaftar,
    PilihGambar,
} from '@/components/admin/form-fields';
import Heading from '@/components/heading';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type Agenda = {
    id: number;
    judul: string;
    tanggal: string;
    waktu: string | null;
    tempat: string;
    kategori: string;
    gambar: string | null;
    hasil: string | null;
    sumber: string | null;
    jejak_hijau: boolean;
    jumlah_bibit: number | null;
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
                                    hint="Contoh: 08.00 – 11.00 WIB. Boleh dikosongkan untuk kegiatan yang sudah lewat."
                                    error={errors.waktu}
                                >
                                    <Input
                                        id="waktu"
                                        name="waktu"
                                        maxLength={60}
                                        defaultValue={agenda?.waktu ?? ''}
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

                            <section className="grid gap-6 rounded-lg border p-4">
                                <div className="grid gap-1">
                                    <h3 className="font-medium">
                                        Dokumentasi dan hasil
                                    </h3>
                                    <p className="text-sm text-muted-foreground">
                                        Diisi setelah kegiatan berlangsung.
                                        Kegiatan yang sudah lewat tampil di
                                        arsip Agenda lengkap dengan foto dan
                                        hasilnya.
                                    </p>
                                </div>
                                <Kolom
                                    id="hasil"
                                    label="Hasil atau catatan"
                                    hint="Contoh: Dilakukan bersama 100 relawan."
                                    error={errors.hasil}
                                >
                                    <Textarea
                                        id="hasil"
                                        name="hasil"
                                        rows={3}
                                        maxLength={500}
                                        defaultValue={agenda?.hasil ?? ''}
                                    />
                                </Kolom>
                                <Kolom
                                    id="sumber"
                                    label="Sumber"
                                    hint="Pihak yang mencatat atau menyelenggarakan, misalnya TFI."
                                    error={errors.sumber}
                                >
                                    <Input
                                        id="sumber"
                                        name="sumber"
                                        maxLength={150}
                                        defaultValue={agenda?.sumber ?? ''}
                                    />
                                </Kolom>
                                <Kolom
                                    id="gambar"
                                    label="Foto kegiatan"
                                    error={errors.gambar}
                                >
                                    <PilihGambar
                                        id="gambar"
                                        name="gambar"
                                        defaultValue={
                                            agenda?.gambar ?? undefined
                                        }
                                        bolehKosong
                                    />
                                </Kolom>
                                <Pilihan
                                    name="jejak_hijau"
                                    label="Tampilkan di Jejak Hijau"
                                    hint="Centang untuk kegiatan penanaman atau perawatan mangrove. Jumlah bibit di bawah ikut dihitung di Beranda."
                                    defaultChecked={
                                        agenda?.jejak_hijau ?? false
                                    }
                                />
                                <Kolom
                                    id="jumlah_bibit"
                                    label="Jumlah bibit ditanam"
                                    hint="Isi hanya untuk kegiatan penanaman. Kosongkan bila tidak ada."
                                    error={errors.jumlah_bibit}
                                >
                                    <Input
                                        id="jumlah_bibit"
                                        name="jumlah_bibit"
                                        type="number"
                                        min={1}
                                        defaultValue={
                                            agenda?.jumlah_bibit ?? ''
                                        }
                                    />
                                </Kolom>
                            </section>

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
