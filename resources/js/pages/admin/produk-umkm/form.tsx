import { Form, Head } from '@inertiajs/react';
import { FormAksi } from '@/components/admin/form-aksi';
import { Kolom, Pilihan, PilihanDaftar } from '@/components/admin/form-fields';
import { PilihFoto } from '@/components/admin/pilih-foto';
import Heading from '@/components/heading';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type Produk = {
    id: number;
    nama: string;
    kategori: string;
    usaha: string | null;
    harga: number | null;
    satuan_harga: string | null;
    deskripsi: string;
    media_id: number | null;
    gambar: string | null;
    whatsapp: string | null;
    unggulan: boolean;
    urutan: number;
    diterbitkan: boolean;
    data_contoh: boolean;
};

export default function ProdukUmkmForm({
    produk,
    kategori,
}: {
    produk: Produk | null;
    kategori: string[];
}) {
    const judul = produk ? 'Ubah produk' : 'Produk baru';
    const formProps = produk
        ? { method: 'put' as const, action: `/admin/produk-umkm/${produk.id}` }
        : { method: 'post' as const, action: '/admin/produk-umkm' };

    return (
        <>
            <Head title={judul} />
            <div className="p-4 md:p-6">
                <Heading
                    title={judul}
                    description="Produk tampil di katalog UMKM Desa. Pembeli memesan lewat WhatsApp pembuatnya, tanpa keranjang atau pembayaran di situs."
                />
                <Form {...formProps} className="grid max-w-2xl gap-6">
                    {({ processing, errors }) => (
                        <>
                            <Kolom
                                id="foto-bawaan"
                                label="Foto produk"
                                error={errors.media_id ?? errors.gambar}
                            >
                                <PilihFoto
                                    mediaIdAwal={produk?.media_id ?? null}
                                    gambarAwal={produk?.gambar ?? null}
                                />
                            </Kolom>

                            <Kolom
                                id="nama"
                                label="Nama produk"
                                error={errors.nama}
                            >
                                <Input
                                    id="nama"
                                    name="nama"
                                    maxLength={120}
                                    defaultValue={produk?.nama ?? ''}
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
                                        defaultValue={produk?.kategori}
                                    />
                                </Kolom>
                                <Kolom
                                    id="usaha"
                                    label="Nama usaha atau pembuat"
                                    hint="Boleh dikosongkan bila belum diketahui."
                                    error={errors.usaha}
                                >
                                    <Input
                                        id="usaha"
                                        name="usaha"
                                        maxLength={120}
                                        defaultValue={produk?.usaha ?? ''}
                                    />
                                </Kolom>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Kolom
                                    id="harga"
                                    label="Harga (Rp)"
                                    hint="Angka saja, tanpa titik. Kosongkan bila harga ditanyakan ke penjual."
                                    error={errors.harga}
                                >
                                    <Input
                                        id="harga"
                                        name="harga"
                                        type="number"
                                        min={0}
                                        inputMode="numeric"
                                        defaultValue={produk?.harga ?? ''}
                                    />
                                </Kolom>
                                <Kolom
                                    id="satuan_harga"
                                    label="Satuan harga"
                                    hint="Contoh: per bungkus, per buah."
                                    error={errors.satuan_harga}
                                >
                                    <Input
                                        id="satuan_harga"
                                        name="satuan_harga"
                                        maxLength={30}
                                        defaultValue={
                                            produk?.satuan_harga ?? ''
                                        }
                                    />
                                </Kolom>
                            </div>

                            <Kolom
                                id="deskripsi"
                                label="Deskripsi"
                                hint="Maksimal 600 huruf. Ceritakan bahan, ukuran, atau cara pakai."
                                error={errors.deskripsi}
                            >
                                <Textarea
                                    id="deskripsi"
                                    name="deskripsi"
                                    rows={4}
                                    maxLength={600}
                                    defaultValue={produk?.deskripsi ?? ''}
                                    required
                                />
                            </Kolom>

                            <Kolom
                                id="whatsapp"
                                label="Nomor WhatsApp penjual"
                                hint="Contoh: 0812 3456 7890. Kosongkan bila belum ada. Tombol pesan menunggu sampai nomor terisi."
                                error={errors.whatsapp}
                            >
                                <Input
                                    id="whatsapp"
                                    name="whatsapp"
                                    inputMode="tel"
                                    defaultValue={
                                        produk?.whatsapp
                                            ? `0${produk.whatsapp.slice(2)}`
                                            : ''
                                    }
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
                                    defaultValue={produk?.urutan ?? 0}
                                    required
                                />
                            </Kolom>

                            <div className="grid gap-4 rounded-lg border p-4">
                                <Pilihan
                                    name="unggulan"
                                    label="Produk unggulan"
                                    hint="Tampil paling awal di katalog dan di Beranda, dengan label Unggulan."
                                    defaultChecked={produk?.unggulan ?? false}
                                />
                                <Pilihan
                                    name="diterbitkan"
                                    label="Tampilkan di situs"
                                    hint="Hilangkan centang untuk menyembunyikan produk tanpa menghapusnya."
                                    defaultChecked={produk?.diterbitkan ?? true}
                                />
                                <Pilihan
                                    name="data_contoh"
                                    label="Tandai Data Contoh"
                                    hint="Hilangkan centang bila produk, harga, dan kontaknya asli dari pelaku UMKM."
                                    defaultChecked={produk?.data_contoh ?? true}
                                />
                            </div>

                            <FormAksi
                                processing={processing}
                                batalHref="/admin/produk-umkm"
                            />
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

ProdukUmkmForm.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Produk UMKM', href: '/admin/produk-umkm' },
    ],
};
