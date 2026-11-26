import { Form, Link } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';

export type PengumumanData = {
    id: number;
    judul: string;
    isi: string;
    tanggal: string;
    penting: boolean;
    popup: boolean;
    tampil_mulai: string | null;
    tampil_selesai: string | null;
    diterbitkan: boolean;
    data_contoh: boolean;
};

function Pilihan({
    name,
    label,
    hint,
    defaultChecked,
}: {
    name: string;
    label: string;
    hint: string;
    defaultChecked: boolean;
}) {
    return (
        <div className="flex items-start gap-3">
            {/* Nilai 0 dikirim saat kotak tidak dicentang, supaya validasi boolean lolos. */}
            <input type="hidden" name={name} value="0" />
            <input
                type="checkbox"
                id={name}
                name={name}
                value="1"
                defaultChecked={defaultChecked}
                className="mt-1 size-4 shrink-0 accent-primary"
            />
            <div className="grid gap-0.5">
                <Label htmlFor={name}>{label}</Label>
                <p className="text-sm text-muted-foreground">{hint}</p>
            </div>
        </div>
    );
}

export function PengumumanForm({
    pengumuman,
}: {
    pengumuman: PengumumanData | null;
}) {
    const edit = pengumuman !== null;
    const hariIni = new Date().toLocaleDateString('en-CA');

    const formProps = edit
        ? {
              method: 'put' as const,
              action: `/admin/pengumuman/${pengumuman.id}`,
          }
        : { method: 'post' as const, action: '/admin/pengumuman' };

    return (
        <Form {...formProps} className="grid max-w-2xl gap-6">
            {({ processing, errors }) => (
                <>
                    <div className="grid gap-2">
                        <Label htmlFor="judul">Judul</Label>
                        <Input
                            id="judul"
                            name="judul"
                            maxLength={150}
                            defaultValue={pengumuman?.judul ?? ''}
                            required
                        />
                        <InputError message={errors.judul} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="isi">Isi</Label>
                        <Textarea
                            id="isi"
                            name="isi"
                            rows={6}
                            maxLength={1000}
                            defaultValue={pengumuman?.isi ?? ''}
                            required
                        />
                        <p className="text-sm text-muted-foreground">
                            Tulis singkat dan jelas, maksimal 1.000 karakter.
                            Isi ini juga tampil di pop-up bila dipilih.
                        </p>
                        <InputError message={errors.isi} />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="grid gap-2">
                            <Label htmlFor="tanggal">Tanggal pengumuman</Label>
                            <Input
                                id="tanggal"
                                name="tanggal"
                                type="date"
                                defaultValue={pengumuman?.tanggal ?? hariIni}
                                required
                            />
                            <InputError message={errors.tanggal} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="tampil_mulai">Tampil mulai</Label>
                            <Input
                                id="tampil_mulai"
                                name="tampil_mulai"
                                type="date"
                                defaultValue={pengumuman?.tampil_mulai ?? ''}
                            />
                            <InputError message={errors.tampil_mulai} />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="tampil_selesai">
                                Tampil sampai
                            </Label>
                            <Input
                                id="tampil_selesai"
                                name="tampil_selesai"
                                type="date"
                                defaultValue={pengumuman?.tampil_selesai ?? ''}
                            />
                            <InputError message={errors.tampil_selesai} />
                        </div>
                    </div>
                    <p className="-mt-3 text-sm text-muted-foreground">
                        Kosongkan tanggal tampil bila pengumuman tidak dibatasi
                        waktu. Setelah tanggal selesai, pengumuman hilang
                        sendiri dari situs.
                    </p>

                    <div className="grid gap-5 rounded-lg border p-4">
                        <Pilihan
                            name="diterbitkan"
                            label="Terbitkan"
                            hint="Hilangkan centang untuk menyimpan sebagai draf. Draf tidak tampil di situs."
                            defaultChecked={pengumuman?.diterbitkan ?? true}
                        />
                        <Pilihan
                            name="penting"
                            label="Tandai penting"
                            hint="Disematkan di atas daftar dan memakai lencana Penting."
                            defaultChecked={pengumuman?.penting ?? false}
                        />
                        <Pilihan
                            name="popup"
                            label="Tampilkan sebagai pop-up"
                            hint="Hanya untuk keadaan darurat, misalnya rob atau cuaca ekstrem. Muncul sekali per kunjungan. Bila ada beberapa, yang terbaru dipakai."
                            defaultChecked={pengumuman?.popup ?? false}
                        />
                        <Pilihan
                            name="data_contoh"
                            label="Tandai Data Contoh"
                            hint="Hilangkan centang setelah isinya resmi dari Pemerintah Desa."
                            defaultChecked={pengumuman?.data_contoh ?? true}
                        />
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Button type="submit" disabled={processing}>
                            {processing && <Spinner />}
                            Simpan
                        </Button>
                        <Button variant="ghost" asChild>
                            <Link href="/admin/pengumuman">Batal</Link>
                        </Button>
                    </div>
                </>
            )}
        </Form>
    );
}
