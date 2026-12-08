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
import { InputRupiah } from '@/components/admin/input-rupiah';
import { PilihFoto } from '@/components/admin/pilih-foto';
import Heading from '@/components/heading';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { KartuProduk } from '@/components/potensi/produk';
import type { FotoSumber, Produk as ProdukPublik } from '@/types/potensi';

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
    urutan: number;
    diterbitkan: boolean;
    data_contoh: boolean;
};

type Isian = {
    nama: string;
    kategori: string;
    usaha: string;
    harga: string;
    satuan_harga: string;
    deskripsi: string;
    whatsapp: string;
    data_contoh: boolean;
};

export default function ProdukUmkmForm({
    produk,
    kategori,
    pengajuan = null,
}: {
    produk: Produk | null;
    kategori: string[];
    pengajuan?: { nama: string | null; tanggal: string | null } | null;
}) {
    const judul = produk ? 'Ubah produk' : 'Produk baru';
    const formProps = produk
        ? { method: 'put' as const, action: `/admin/produk-umkm/${produk.id}` }
        : { method: 'post' as const, action: '/admin/produk-umkm' };

    const [isian, setIsian] = useState<Isian>({
        nama: produk?.nama ?? '',
        kategori: produk?.kategori ?? kategori[0] ?? '',
        usaha: produk?.usaha ?? '',
        harga: produk?.harga !== null && produk ? String(produk.harga) : '',
        satuan_harga: produk?.satuan_harga ?? '',
        deskripsi: produk?.deskripsi ?? '',
        whatsapp: produk?.whatsapp ?? '',
        data_contoh: produk?.data_contoh ?? true,
    });
    const [foto, setFoto] = useState<FotoSumber>({ src: null, imageKey: null });

    // Semua isian dibaca dari formulir lewat nama kolomnya.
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

    const harga = Number(isian.harga);
    const digitWa = isian.whatsapp.replace(/\D/g, '');
    const pratinjau: ProdukPublik = {
        id: 0,
        name: isian.nama.trim() || 'Nama produk',
        category: isian.kategori,
        maker: isian.usaha.trim() || null,
        price: isian.harga.trim() !== '' && !isNaN(harga) ? harga : null,
        priceUnit: isian.satuan_harga.trim() || null,
        description: isian.deskripsi.trim() || 'Deskripsi produk.',
        whatsapp: digitWa.length >= 9 ? digitWa : null,
        featured: false,
        isSample: isian.data_contoh,
        ...foto,
    };

    return (
        <>
            <Head title={judul} />
            <div className="p-4 md:p-6">
                <Heading
                    title={judul}
                    description="Isi empat bagian di bawah. Tanda Wajib harus diisi. Pembeli memesan lewat WhatsApp penjual, tanpa keranjang dan tanpa pembayaran di situs."
                />
                {pengajuan && (
                    <div
                        role="note"
                        className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950"
                    >
                        <p className="font-semibold">
                            Diajukan warga
                            {pengajuan.nama ? ` oleh ${pengajuan.nama}` : ''}
                            {pengajuan.tanggal ? `, ${pengajuan.tanggal}` : ''}
                        </p>
                        <p className="mt-1">
                            Periksa nama, harga, foto, dan nomor WhatsApp. Bila
                            sudah sesuai, centang Tampilkan di situs lalu
                            simpan. Bila tidak layak, hapus produk ini.
                        </p>
                    </div>
                )}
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
                                    judul="Informasi produk"
                                    penjelasan="Nama dan cerita singkat tentang produk."
                                >
                                    <Kolom
                                        id="nama"
                                        label="Nama produk"
                                        wajib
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
                                            wajib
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
                                            wajib={false}
                                            hint="Kosongkan bila belum tahu. Nama usaha tidak akan dikarang."
                                            error={errors.usaha}
                                        >
                                            <Input
                                                id="usaha"
                                                name="usaha"
                                                maxLength={120}
                                                defaultValue={
                                                    produk?.usaha ?? ''
                                                }
                                            />
                                        </Kolom>
                                    </div>
                                    <Kolom
                                        id="deskripsi"
                                        label="Deskripsi"
                                        wajib
                                        hint={`Ceritakan bahan, ukuran, atau cara pakai. Maksimal 600 huruf (terpakai ${isian.deskripsi.length}).`}
                                        error={errors.deskripsi}
                                    >
                                        <Textarea
                                            id="deskripsi"
                                            name="deskripsi"
                                            rows={4}
                                            maxLength={600}
                                            defaultValue={
                                                produk?.deskripsi ?? ''
                                            }
                                            required
                                        />
                                    </Kolom>
                                </Bagian>

                                <Bagian
                                    nomor={2}
                                    judul="Foto produk"
                                    penjelasan="Foto yang jelas membuat produk lebih menarik."
                                >
                                    <Kolom
                                        id="foto-bawaan"
                                        label="Foto"
                                        wajib
                                        error={errors.media_id ?? errors.gambar}
                                    >
                                        <PilihFoto
                                            mediaIdAwal={
                                                produk?.media_id ?? null
                                            }
                                            gambarAwal={produk?.gambar ?? null}
                                            onUbah={setFoto}
                                        />
                                    </Kolom>
                                </Bagian>

                                <Bagian
                                    nomor={3}
                                    judul="Harga dan pemesanan"
                                    penjelasan="Kosongkan harga bila ditanyakan langsung ke penjual."
                                >
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Kolom
                                            id="harga"
                                            label="Harga (Rp)"
                                            wajib={false}
                                            hint="Ketik angkanya saja, titik ribuan muncul otomatis. Contoh: 15.000"
                                            error={errors.harga}
                                        >
                                            <InputRupiah
                                                id="harga"
                                                name="harga"
                                                defaultValue={produk?.harga}
                                                onNilai={(angka) =>
                                                    setIsian((lama) => ({
                                                        ...lama,
                                                        harga: angka,
                                                    }))
                                                }
                                            />
                                        </Kolom>
                                        <Kolom
                                            id="satuan_harga"
                                            label="Satuan harga"
                                            wajib={false}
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
                                        id="whatsapp"
                                        label="Nomor WhatsApp penjual"
                                        wajib={false}
                                        hint="Contoh: 0812 3456 7890. Selama kosong, tombol pesan belum aktif di situs."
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
                                </Bagian>

                                <Bagian
                                    nomor={4}
                                    judul="Publikasi"
                                    penjelasan="Atur apakah dan bagaimana produk tampil di situs."
                                >
                                    <div className="grid gap-4">
                                        <Pilihan
                                            name="diterbitkan"
                                            label="Tampilkan di situs"
                                            hint="Hilangkan centang untuk menyembunyikan produk tanpa menghapusnya."
                                            defaultChecked={
                                                produk?.diterbitkan ?? true
                                            }
                                        />
                                        <Pilihan
                                            name="data_contoh"
                                            label="Tandai sebagai Data Contoh"
                                            hint="Hilangkan centang bila produk, harga, dan kontaknya sudah asli dari pelaku UMKM."
                                            defaultChecked={
                                                produk?.data_contoh ?? true
                                            }
                                        />
                                    </div>
                                    <Kolom
                                        id="urutan"
                                        label="Urutan"
                                        wajib
                                        hint="Angka kecil tampil lebih dulu. Isi 0 bila tidak peduli."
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
                                    className="mm-root mx-auto w-full max-w-[17.5rem] lg:max-w-none"
                                >
                                    <KartuProduk
                                        produk={pratinjau}
                                        onBuka={() => {}}
                                    />
                                </div>
                                <p className="text-sm text-muted-foreground">
                                    Begini kartu produk tampil di katalog.
                                    Berubah langsung saat Anda mengisi.
                                </p>
                            </aside>

                            <FormAksi
                                processing={processing}
                                batalHref="/admin/produk-umkm"
                                lengket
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
        { title: 'Formulir produk', href: '#' },
    ],
};
