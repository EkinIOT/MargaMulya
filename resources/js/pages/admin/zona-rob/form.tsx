import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import { FormAksi } from '@/components/admin/form-aksi';
import { Bagian, Kolom, Pilihan } from '@/components/admin/form-fields';
import { GambarZona } from '@/components/admin/gambar-zona';
import { KalibrasiZona } from '@/components/admin/kalibrasi-zona';
import Heading from '@/components/heading';
import { Input } from '@/components/ui/input';

type Zona = {
    id: number;
    nama: string;
    keterangan: string | null;
    poligon: [number, number][];
    ambang_msl_m: number | null;
    dasar_ambang: string | null;
    urutan: number;
    diterbitkan: boolean;
    data_contoh: boolean;
};

export default function ZonaRobForm({
    zona,
    pusat,
}: {
    zona: Zona | null;
    pusat: [number, number];
}) {
    const judul = zona ? 'Ubah zona' : 'Zona baru';
    const formProps = zona
        ? { method: 'put' as const, action: `/admin/zona-rob/${zona.id}` }
        : { method: 'post' as const, action: '/admin/zona-rob' };
    const [ambang, setAmbang] = useState(
        zona?.ambang_msl_m !== null && zona?.ambang_msl_m !== undefined
            ? String(zona.ambang_msl_m)
            : '',
    );
    const [dasar, setDasar] = useState(zona?.dasar_ambang ?? '');

    return (
        <>
            <Head title={judul} />
            <div className="p-4 md:p-6">
                <Heading
                    title={judul}
                    description="Gambar batas zona, lalu isi ambang genangannya bila sudah ada dasar yang jelas. Zona tanpa ambang tampil abu-abu di peta."
                />
                <Form {...formProps} className="grid max-w-3xl gap-6">
                    {({ processing, errors }) => (
                        <>
                            <Bagian
                                nomor={1}
                                judul="Zona"
                                penjelasan="Nama wilayah, misalnya RW atau blok."
                            >
                                <Kolom
                                    id="nama"
                                    label="Nama zona"
                                    wajib
                                    error={errors.nama}
                                >
                                    <Input
                                        id="nama"
                                        name="nama"
                                        maxLength={120}
                                        defaultValue={zona?.nama ?? ''}
                                        required
                                    />
                                </Kolom>
                                <Kolom
                                    id="keterangan"
                                    label="Keterangan"
                                    wajib={false}
                                    hint="Misalnya ciri wilayah atau akses jalan. Maksimal 300 huruf."
                                    error={errors.keterangan}
                                >
                                    <Input
                                        id="keterangan"
                                        name="keterangan"
                                        maxLength={300}
                                        defaultValue={zona?.keterangan ?? ''}
                                    />
                                </Kolom>
                            </Bagian>

                            <Bagian
                                nomor={2}
                                judul="Batas zona di peta"
                                penjelasan="Wajib. Klik minimal tiga titik di sekeliling zona."
                            >
                                <GambarZona
                                    awal={zona?.poligon ?? []}
                                    pusat={pusat}
                                    galat={errors.poligon}
                                />
                            </Bagian>

                            <Bagian
                                nomor={3}
                                judul="Ambang genangan"
                                penjelasan="Muka air total laut (meter, ukuran model Open-Meteo) saat bagian terendah zona mulai tergenang. Boleh dikosongkan."
                            >
                                <KalibrasiZona
                                    onTerapkan={(a, d) => {
                                        setAmbang(String(a));
                                        setDasar(d);
                                    }}
                                />
                                <div className="grid gap-4 sm:grid-cols-[12rem_1fr]">
                                    <Kolom
                                        id="ambang_msl_m"
                                        label="Ambang (meter)"
                                        wajib={false}
                                        hint="Contoh: 0.72"
                                        error={errors.ambang_msl_m}
                                    >
                                        <Input
                                            id="ambang_msl_m"
                                            name="ambang_msl_m"
                                            inputMode="decimal"
                                            value={ambang}
                                            onChange={(e) =>
                                                setAmbang(e.target.value)
                                            }
                                        />
                                    </Kolom>
                                    <Kolom
                                        id="dasar_ambang"
                                        label="Dasar angka ambang"
                                        wajib={false}
                                        hint="Wajib bila ambang diisi: kejadian apa, kapan, dan siapa yang mencatat. Maksimal 300 huruf."
                                        error={errors.dasar_ambang}
                                    >
                                        <Input
                                            id="dasar_ambang"
                                            name="dasar_ambang"
                                            maxLength={300}
                                            value={dasar}
                                            onChange={(e) =>
                                                setDasar(e.target.value)
                                            }
                                        />
                                    </Kolom>
                                </div>
                            </Bagian>

                            <Bagian
                                nomor={4}
                                judul="Publikasi"
                                penjelasan="Atur apakah dan bagaimana zona tampil di situs."
                            >
                                <div className="grid gap-4">
                                    <Pilihan
                                        name="diterbitkan"
                                        label="Tampilkan di situs"
                                        hint="Hilangkan centang untuk menyembunyikan zona tanpa menghapusnya."
                                        defaultChecked={
                                            zona?.diterbitkan ?? true
                                        }
                                    />
                                    <Pilihan
                                        name="data_contoh"
                                        label="Tandai sebagai Data Contoh"
                                        hint="Hilangkan centang bila batas dan ambang zona sudah dikonfirmasi Pemerintah Desa."
                                        defaultChecked={
                                            zona?.data_contoh ?? true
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
                                        defaultValue={zona?.urutan ?? 0}
                                        required
                                        className="max-w-40"
                                    />
                                </Kolom>
                            </Bagian>

                            <FormAksi
                                processing={processing}
                                batalHref="/admin/zona-rob"
                                lengket
                            />
                        </>
                    )}
                </Form>
            </div>
        </>
    );
}

ZonaRobForm.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Zona rawan rob', href: '/admin/zona-rob' },
        { title: 'Formulir zona', href: '#' },
    ],
};
