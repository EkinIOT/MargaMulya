import { Form, Head } from '@inertiajs/react';
import { FormAksi } from '@/components/admin/form-aksi';
import { Kolom, Pilihan, PilihanDaftar } from '@/components/admin/form-fields';
import { PilihFoto } from '@/components/admin/pilih-foto';
import { PilihTitik } from '@/components/admin/pilih-titik';
import Heading from '@/components/heading';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type Destinasi = {
    id: number;
    nama: string;
    kategori: string;
    ringkasan: string;
    deskripsi: string;
    media_id: number | null;
    gambar: string | null;
    alamat: string | null;
    lintang: string | null;
    bujur: string | null;
    tautan_peta: string | null;
    jam_buka: string | null;
    tiket: string | null;
    fasilitas: string | null;
    aktivitas: string | null;
    petunjuk_arah: string | null;
    urutan: number;
    diterbitkan: boolean;
    data_contoh: boolean;
};

export default function DestinasiWisataForm({
    destinasi,
    kategori,
}: {
    destinasi: Destinasi | null;
    kategori: string[];
}) {
    const judul = destinasi ? 'Ubah destinasi' : 'Destinasi baru';
    const formProps = destinasi
        ? {
              method: 'put' as const,
              action: `/admin/destinasi-wisata/${destinasi.id}`,
          }
        : { method: 'post' as const, action: '/admin/destinasi-wisata' };

    return (
        <>
            <Head title={judul} />
            <div className="p-4 md:p-6">
                <Heading
                    title={judul}
                    description="Isi hanya yang sudah dipastikan benar. Bagian yang dikosongkan tidak ditampilkan di situs."
                />
                <Form {...formProps} className="grid max-w-2xl gap-6">
                    {({ processing, errors }) => (
                        <>
                            <Kolom
                                id="foto-bawaan"
                                label="Foto destinasi"
                                error={errors.media_id ?? errors.gambar}
                            >
                                <PilihFoto
                                    mediaIdAwal={destinasi?.media_id ?? null}
                                    gambarAwal={destinasi?.gambar ?? null}
                                />
                            </Kolom>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Kolom
                                    id="nama"
                                    label="Nama destinasi"
                                    error={errors.nama}
                                >
                                    <Input
                                        id="nama"
                                        name="nama"
                                        maxLength={120}
                                        defaultValue={destinasi?.nama ?? ''}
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
                                        defaultValue={destinasi?.kategori}
                                    />
                                </Kolom>
                            </div>

                            <Kolom
                                id="ringkasan"
                                label="Ringkasan"
                                hint="Satu kalimat untuk kartu. Maksimal 200 huruf."
                                error={errors.ringkasan}
                            >
                                <Input
                                    id="ringkasan"
                                    name="ringkasan"
                                    maxLength={200}
                                    defaultValue={destinasi?.ringkasan ?? ''}
                                    required
                                />
                            </Kolom>

                            <Kolom
                                id="deskripsi"
                                label="Deskripsi"
                                hint="Pisahkan paragraf dengan satu baris kosong."
                                error={errors.deskripsi}
                            >
                                <Textarea
                                    id="deskripsi"
                                    name="deskripsi"
                                    rows={6}
                                    maxLength={3000}
                                    defaultValue={destinasi?.deskripsi ?? ''}
                                    required
                                />
                            </Kolom>

                            <fieldset className="grid gap-4 rounded-lg border p-4">
                                <legend className="px-2 text-sm font-semibold">
                                    Lokasi
                                </legend>
                                <Kolom
                                    id="alamat"
                                    label="Alamat atau patokan"
                                    error={errors.alamat}
                                >
                                    <Input
                                        id="alamat"
                                        name="alamat"
                                        maxLength={200}
                                        defaultValue={destinasi?.alamat ?? ''}
                                    />
                                </Kolom>
                                <PilihTitik
                                    lintangAwal={destinasi?.lintang ?? null}
                                    bujurAwal={destinasi?.bujur ?? null}
                                    galat={{
                                        lintang: errors.lintang,
                                        bujur: errors.bujur,
                                    }}
                                />
                                <Kolom
                                    id="tautan_peta"
                                    label="Tautan Google Maps (opsional)"
                                    hint="Dipakai tombol Buka di Google Maps bila titik koordinat belum diisi. Tanpa keduanya, tombol mencari nama destinasi."
                                    error={errors.tautan_peta}
                                >
                                    <Input
                                        id="tautan_peta"
                                        name="tautan_peta"
                                        type="url"
                                        maxLength={300}
                                        placeholder="https://maps.app.goo.gl/..."
                                        defaultValue={
                                            destinasi?.tautan_peta ?? ''
                                        }
                                    />
                                </Kolom>
                                <Kolom
                                    id="petunjuk_arah"
                                    label="Petunjuk arah"
                                    hint="Pisahkan paragraf dengan satu baris kosong."
                                    error={errors.petunjuk_arah}
                                >
                                    <Textarea
                                        id="petunjuk_arah"
                                        name="petunjuk_arah"
                                        rows={3}
                                        maxLength={1000}
                                        defaultValue={
                                            destinasi?.petunjuk_arah ?? ''
                                        }
                                    />
                                </Kolom>
                            </fieldset>

                            <fieldset className="grid gap-4 rounded-lg border p-4">
                                <legend className="px-2 text-sm font-semibold">
                                    Informasi pengunjung
                                </legend>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Kolom
                                        id="jam_buka"
                                        label="Jam buka"
                                        error={errors.jam_buka}
                                    >
                                        <Input
                                            id="jam_buka"
                                            name="jam_buka"
                                            maxLength={120}
                                            defaultValue={
                                                destinasi?.jam_buka ?? ''
                                            }
                                        />
                                    </Kolom>
                                    <Kolom
                                        id="tiket"
                                        label="Tiket masuk"
                                        error={errors.tiket}
                                    >
                                        <Input
                                            id="tiket"
                                            name="tiket"
                                            maxLength={120}
                                            defaultValue={
                                                destinasi?.tiket ?? ''
                                            }
                                        />
                                    </Kolom>
                                </div>
                                <Kolom
                                    id="fasilitas"
                                    label="Fasilitas"
                                    hint="Satu fasilitas per baris."
                                    error={errors.fasilitas}
                                >
                                    <Textarea
                                        id="fasilitas"
                                        name="fasilitas"
                                        rows={4}
                                        maxLength={1000}
                                        defaultValue={
                                            destinasi?.fasilitas ?? ''
                                        }
                                    />
                                </Kolom>
                                <Kolom
                                    id="aktivitas"
                                    label="Aktivitas"
                                    hint="Satu aktivitas per baris."
                                    error={errors.aktivitas}
                                >
                                    <Textarea
                                        id="aktivitas"
                                        name="aktivitas"
                                        rows={4}
                                        maxLength={1000}
                                        defaultValue={
                                            destinasi?.aktivitas ?? ''
                                        }
                                    />
                                </Kolom>
                            </fieldset>

                            <Kolom
                                id="urutan"
                                label="Urutan"
                                hint="Angka kecil tampil lebih dulu. Nomor penanda di peta mengikuti urutan ini."
                                error={errors.urutan}
                            >
                                <Input
                                    id="urutan"
                                    name="urutan"
                                    type="number"
                                    min={0}
                                    max={9999}
                                    defaultValue={destinasi?.urutan ?? 0}
                                    required
                                />
                            </Kolom>

                            <div className="grid gap-4 rounded-lg border p-4">
                                <Pilihan
                                    name="diterbitkan"
                                    label="Tampilkan di situs"
                                    hint="Hilangkan centang untuk menyembunyikan destinasi tanpa menghapusnya."
                                    defaultChecked={
                                        destinasi?.diterbitkan ?? true
                                    }
                                />
                                <Pilihan
                                    name="data_contoh"
                                    label="Tandai Data Contoh"
                                    hint="Hilangkan centang bila informasinya sudah dikonfirmasi Pemerintah Desa."
                                    defaultChecked={
                                        destinasi?.data_contoh ?? true
                                    }
                                />
                            </div>

                            <FormAksi
                                processing={processing}
                                batalHref="/admin/destinasi-wisata"
                            />
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

DestinasiWisataForm.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Destinasi wisata', href: '/admin/destinasi-wisata' },
    ],
};
