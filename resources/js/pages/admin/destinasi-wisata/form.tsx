import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { FormAksi } from '@/components/admin/form-aksi';
import {
    Bagian,
    Kolom,
    Pilihan,
    PilihanDaftar,
} from '@/components/admin/form-fields';
import { PilihFoto } from '@/components/admin/pilih-foto';
import { PilihTitik } from '@/components/admin/pilih-titik';
import Heading from '@/components/heading';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { KartuDestinasi } from '@/components/potensi/wisata';
import type { Destinasi as DestinasiPublik, FotoSumber } from '@/types/potensi';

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

type Isian = {
    nama: string;
    kategori: string;
    ringkasan: string;
    jam_buka: string;
    tiket: string;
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

    const [isian, setIsian] = useState<Isian>({
        nama: destinasi?.nama ?? '',
        kategori: destinasi?.kategori ?? kategori[0] ?? '',
        ringkasan: destinasi?.ringkasan ?? '',
        jam_buka: destinasi?.jam_buka ?? '',
        tiket: destinasi?.tiket ?? '',
        data_contoh: destinasi?.data_contoh ?? true,
    });
    const [foto, setFoto] = useState<FotoSumber>({ src: null, imageKey: null });

    function ikuti(e: FormEvent<HTMLFormElement>) {
        const t = e.target as HTMLInputElement;

        if (!t.name || !(t.name in isian)) {
            return;
        }

        setIsian((lama) => ({
            ...lama,
            [t.name]: t.type === 'checkbox' ? t.checked : t.value,
        }));
    }

    const pratinjau: DestinasiPublik = {
        id: 0,
        name: isian.nama.trim() || 'Nama destinasi',
        category: isian.kategori,
        summary: isian.ringkasan.trim() || 'Ringkasan destinasi.',
        paragraphs: [],
        address: null,
        lat: null,
        lng: null,
        mapUrl: null,
        hours: isian.jam_buka.trim() || null,
        ticket: isian.tiket.trim() || null,
        facilities: [],
        activities: [],
        directions: [],
        isSample: isian.data_contoh,
        ...foto,
    };

    return (
        <>
            <Head title={judul} />
            <div className="p-4 md:p-6">
                <Heading
                    title={judul}
                    description="Isi empat bagian di bawah. Tanda Wajib harus diisi. Isi hanya yang sudah pasti benar, bagian yang dikosongkan tidak ditampilkan di situs."
                />
                <Form
                    {...formProps}
                    onInput={ikuti}
                    className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid min-w-0 gap-6">
                                <Bagian
                                    nomor={1}
                                    judul="Informasi destinasi"
                                    penjelasan="Nama dan cerita tentang tempat ini."
                                >
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Kolom
                                            id="nama"
                                            label="Nama destinasi"
                                            wajib
                                            error={errors.nama}
                                        >
                                            <Input
                                                id="nama"
                                                name="nama"
                                                maxLength={120}
                                                defaultValue={
                                                    destinasi?.nama ?? ''
                                                }
                                                required
                                            />
                                        </Kolom>
                                        <Kolom
                                            id="kategori"
                                            label="Kategori"
                                            wajib
                                            error={errors.kategori}
                                        >
                                            <PilihanDaftar
                                                id="kategori"
                                                name="kategori"
                                                options={kategori}
                                                defaultValue={
                                                    destinasi?.kategori
                                                }
                                            />
                                        </Kolom>
                                    </div>
                                    <Kolom
                                        id="ringkasan"
                                        label="Ringkasan"
                                        wajib
                                        hint="Satu kalimat untuk kartu. Maksimal 200 huruf."
                                        error={errors.ringkasan}
                                    >
                                        <Input
                                            id="ringkasan"
                                            name="ringkasan"
                                            maxLength={200}
                                            defaultValue={
                                                destinasi?.ringkasan ?? ''
                                            }
                                            required
                                        />
                                    </Kolom>
                                    <Kolom
                                        id="deskripsi"
                                        label="Deskripsi"
                                        wajib
                                        hint="Cerita lengkap tentang destinasi. Untuk paragraf baru, beri satu baris kosong."
                                        error={errors.deskripsi}
                                    >
                                        <Textarea
                                            id="deskripsi"
                                            name="deskripsi"
                                            rows={6}
                                            maxLength={3000}
                                            defaultValue={
                                                destinasi?.deskripsi ?? ''
                                            }
                                            required
                                        />
                                    </Kolom>
                                </Bagian>

                                <Bagian
                                    nomor={2}
                                    judul="Foto destinasi"
                                    penjelasan="Foto utama yang tampil di kartu dan di halaman detail."
                                >
                                    <Kolom
                                        id="foto-bawaan"
                                        label="Foto"
                                        wajib
                                        error={errors.media_id ?? errors.gambar}
                                    >
                                        <PilihFoto
                                            mediaIdAwal={
                                                destinasi?.media_id ?? null
                                            }
                                            gambarAwal={
                                                destinasi?.gambar ?? null
                                            }
                                            onUbah={setFoto}
                                        />
                                    </Kolom>
                                </Bagian>

                                <Bagian
                                    nomor={3}
                                    judul="Lokasi dan kunjungan"
                                    penjelasan="Semua kolom di bagian ini boleh dikosongkan. Yang kosong tidak ditampilkan di situs."
                                >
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
                                            defaultValue={
                                                destinasi?.alamat ?? ''
                                            }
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
                                        label="Tautan Google Maps"
                                        wajib={false}
                                        hint="Dipakai tombol Buka di Google Maps bila titik belum diisi. Bila keduanya kosong, tombol mencari nama destinasi."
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
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Kolom
                                            id="jam_buka"
                                            label="Jam buka"
                                            wajib={false}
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
                                            wajib={false}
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
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Kolom
                                            id="fasilitas"
                                            label="Fasilitas"
                                            wajib={false}
                                            hint="Tulis satu fasilitas di setiap baris."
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
                                            wajib={false}
                                            hint="Tulis satu aktivitas di setiap baris."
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
                                    </div>
                                    <Kolom
                                        id="petunjuk_arah"
                                        label="Petunjuk arah"
                                        wajib={false}
                                        hint="Cara menuju lokasi. Untuk paragraf baru, beri satu baris kosong."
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
                                </Bagian>

                                <Bagian
                                    nomor={4}
                                    judul="Publikasi"
                                    penjelasan="Atur apakah dan bagaimana destinasi tampil di situs."
                                >
                                    <div className="grid gap-4">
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
                                            label="Tandai sebagai Data Contoh"
                                            hint="Hilangkan centang bila informasinya sudah dikonfirmasi Pemerintah Desa."
                                            defaultChecked={
                                                destinasi?.data_contoh ?? true
                                            }
                                        />
                                    </div>
                                    <Kolom
                                        id="urutan"
                                        label="Urutan"
                                        wajib
                                        hint="Angka kecil tampil lebih dulu. Nomor penanda di peta mengikuti urutan ini."
                                        error={errors.urutan}
                                    >
                                        <Input
                                            id="urutan"
                                            name="urutan"
                                            type="number"
                                            min={0}
                                            max={9999}
                                            defaultValue={
                                                destinasi?.urutan ?? 0
                                            }
                                            required
                                            className="max-w-40"
                                        />
                                    </Kolom>
                                </Bagian>
                            </div>

                            <aside
                                aria-labelledby="pratinjau-judul"
                                className="grid gap-3 lg:sticky lg:top-4"
                            >
                                <h2
                                    id="pratinjau-judul"
                                    className="text-base font-semibold text-navy"
                                >
                                    Pratinjau di situs
                                </h2>
                                <div
                                    inert
                                    className="mm-root mx-auto w-full max-w-[22rem] lg:max-w-none"
                                >
                                    <KartuDestinasi
                                        destinasi={pratinjau}
                                        nomor={null}
                                        onBuka={() => {}}
                                        onLihatPeta={() => {}}
                                    />
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Begini kartu destinasi tampil di halaman
                                    Wisata. Berubah langsung saat Anda mengisi.
                                </p>
                            </aside>

                            <FormAksi
                                processing={processing}
                                batalHref="/admin/destinasi-wisata"
                                lengket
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
        { title: 'Formulir destinasi', href: '#' },
    ],
};
