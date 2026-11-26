import { Form, Head } from '@inertiajs/react';
import { FormAksi } from '@/components/admin/form-aksi';
import { Kolom } from '@/components/admin/form-fields';
import Heading from '@/components/heading';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

type Kontak = {
    alamat: string;
    whatsapp: string;
    email: string;
    situs_resmi: string;
    instagram: string;
    facebook: string;
    youtube: string;
};

export default function KontakAdmin({ kontak }: { kontak: Kontak }) {
    return (
        <>
            <Head title="Kontak desa" />
            <div className="p-4 md:p-6">
                <Heading
                    title="Kontak desa"
                    description="Alamat, nomor, email, dan media sosial desa. Tampil di footer, halaman Kontak, dan Profil Desa. Kolom yang dikosongkan akan ditampilkan sebagai menunggu konfirmasi."
                />
                <Form
                    method="put"
                    action="/admin/kontak"
                    className="grid max-w-2xl gap-8"
                >
                    {({ processing, errors }) => (
                        <>
                            <section className="grid gap-6">
                                <h3 className="font-medium">Kantor desa</h3>
                                <Kolom
                                    id="alamat"
                                    label="Alamat kantor"
                                    error={errors.alamat}
                                >
                                    <Textarea
                                        id="alamat"
                                        name="alamat"
                                        rows={3}
                                        maxLength={200}
                                        defaultValue={kontak.alamat}
                                        required
                                    />
                                </Kolom>
                                <Kolom
                                    id="whatsapp"
                                    label="Nomor WhatsApp"
                                    hint="Awali dengan 62, tanpa spasi atau tanda plus. Contoh: 6281234567890. Isi hanya bila nomor resmi sudah dikonfirmasi."
                                    error={errors.whatsapp}
                                >
                                    <Input
                                        id="whatsapp"
                                        name="whatsapp"
                                        inputMode="numeric"
                                        maxLength={15}
                                        defaultValue={kontak.whatsapp}
                                    />
                                </Kolom>
                                <Kolom
                                    id="email"
                                    label="Email"
                                    error={errors.email}
                                >
                                    <Input
                                        id="email"
                                        name="email"
                                        type="email"
                                        maxLength={100}
                                        defaultValue={kontak.email}
                                    />
                                </Kolom>
                            </section>

                            <section className="grid gap-6">
                                <h3 className="font-medium">
                                    Situs dan media sosial
                                </h3>
                                <Kolom
                                    id="situs_resmi"
                                    label="Situs resmi desa"
                                    hint="Alamat lengkap, diawali https://"
                                    error={errors.situs_resmi}
                                >
                                    <Input
                                        id="situs_resmi"
                                        name="situs_resmi"
                                        type="url"
                                        maxLength={150}
                                        defaultValue={kontak.situs_resmi}
                                    />
                                </Kolom>
                                <Kolom
                                    id="instagram"
                                    label="Instagram"
                                    hint="Alamat lengkap profil, diawali https://"
                                    error={errors.instagram}
                                >
                                    <Input
                                        id="instagram"
                                        name="instagram"
                                        type="url"
                                        maxLength={200}
                                        defaultValue={kontak.instagram}
                                    />
                                </Kolom>
                                <Kolom
                                    id="facebook"
                                    label="Facebook"
                                    error={errors.facebook}
                                >
                                    <Input
                                        id="facebook"
                                        name="facebook"
                                        type="url"
                                        maxLength={200}
                                        defaultValue={kontak.facebook}
                                    />
                                </Kolom>
                                <Kolom
                                    id="youtube"
                                    label="YouTube"
                                    error={errors.youtube}
                                >
                                    <Input
                                        id="youtube"
                                        name="youtube"
                                        type="url"
                                        maxLength={200}
                                        defaultValue={kontak.youtube}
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

KontakAdmin.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Kontak desa', href: '/admin/kontak' },
    ],
};
