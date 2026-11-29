import { useForm } from '@inertiajs/react';
import { CheckCircle2, ImagePlus, Store } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import type { ChangeEvent, FormEvent, ReactNode } from 'react';
import { buttonClass, Container } from '@/components/home/primitives';
import { kompresFoto } from '@/lib/kompres-foto';
import { cn } from '@/lib/utils';

const fieldClass =
    'block min-h-12 w-full rounded-lg border-[1.5px] border-stone bg-white px-4 text-[1rem] text-ink transition-colors placeholder:text-ink-soft focus:border-navy aria-invalid:border-status-red';

type Isian = {
    pengaju_nama: string;
    usaha: string;
    nama: string;
    kategori: string;
    harga: string;
    satuan_harga: string;
    deskripsi: string;
    whatsapp: string;
    foto: File | null;
    setuju: boolean;
    website: string;
};

function Kolom({
    id,
    label,
    opsional,
    galat,
    petunjuk,
    children,
}: {
    id: string;
    label: string;
    opsional?: boolean;
    galat?: string;
    petunjuk?: string;
    children: ReactNode;
}) {
    return (
        <div className="flex flex-col gap-2">
            <label
                htmlFor={id}
                className="text-[0.9375rem] font-semibold text-ink"
            >
                {label}
                {opsional && (
                    <span className="mm-muted ml-1.5 font-normal text-ink-muted">
                        (boleh dikosongkan)
                    </span>
                )}
            </label>
            {children}
            {petunjuk && !galat && (
                <p
                    id={`${id}-hint`}
                    className="mm-muted text-[0.8125rem] text-ink-muted"
                >
                    {petunjuk}
                </p>
            )}
            {galat && (
                <p
                    id={`${id}-error`}
                    role="alert"
                    className="text-[0.875rem] font-semibold text-status-red"
                >
                    {galat}
                </p>
            )}
        </div>
    );
}

/**
 * Warga mengajukan produknya ke katalog UMKM. Pengajuan tersimpan tersembunyi dan baru
 * tampil setelah admin desa meninjaunya di /admin/produk-umkm.
 */
export function AjukanProduk({ kategori }: { kategori: string[] }) {
    const dasar = useId();
    const [buka, setBuka] = useState(false);
    const [terkirim, setTerkirim] = useState(false);
    const [pratinjau, setPratinjau] = useState<string | null>(null);
    const [memproses, setMemproses] = useState(false);
    const form = useForm<Isian>({
        pengaju_nama: '',
        usaha: '',
        nama: '',
        kategori: '',
        harga: '',
        satuan_harga: '',
        deskripsi: '',
        whatsapp: '',
        foto: null,
        setuju: false,
        website: '',
    });

    useEffect(
        () => () => {
            if (pratinjau) {
                URL.revokeObjectURL(pratinjau);
            }
        },
        [pratinjau],
    );

    const id = (k: string) => `${dasar}-${k}`;
    const terhubung = (k: keyof Isian) =>
        form.errors[k] ? `${id(k)}-error` : undefined;

    async function pilihFoto(e: ChangeEvent<HTMLInputElement>) {
        const berkas = e.target.files?.[0];

        if (!berkas) {
            return;
        }

        setMemproses(true);

        try {
            const kecil = await kompresFoto(berkas);
            form.setData('foto', kecil);
            setPratinjau(URL.createObjectURL(kecil));
            form.clearErrors('foto');
        } catch {
            form.setError(
                'foto',
                'Foto tidak bisa dibaca. Coba foto lain berformat JPG atau PNG.',
            );
        } finally {
            setMemproses(false);
        }
    }

    function kirim(e: FormEvent) {
        e.preventDefault();
        form.post('/umkm/ajukan', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setPratinjau(null);
                setTerkirim(true);
            },
        });
    }

    const teks = (k: Exclude<keyof Isian, 'foto' | 'setuju'>) => ({
        id: id(k),
        name: k,
        value: form.data[k],
        onChange: (
            e: ChangeEvent<
                HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
            >,
        ) => form.setData(k, e.target.value),
        'aria-invalid': !!form.errors[k],
        'aria-describedby': terhubung(k) ?? `${id(k)}-hint`,
    });

    return (
        <section
            id="ajukan-produk"
            aria-labelledby="ajukan-produk-judul"
            className="scroll-mt-24 border-t border-stone bg-white py-10 sm:py-14"
        >
            <Container>
                <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                    <div className="flex max-w-[38rem] flex-col gap-3">
                        <h2
                            id="ajukan-produk-judul"
                            className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.1] font-bold text-navy"
                        >
                            Punya produk? Ajukan ke katalog.
                        </h2>
                        <p className="mm-muted text-[1.0625rem] leading-[1.65] text-ink-muted">
                            Gratis untuk warga Marga Mulya. Produk tampil
                            setelah dicek pengelola desa.
                        </p>
                    </div>
                    {!buka && !terkirim && (
                        <button
                            type="button"
                            onClick={() => setBuka(true)}
                            aria-expanded={false}
                            aria-controls={id('form')}
                            className={buttonClass('primary', 'self-start')}
                        >
                            <Store className="size-5" aria-hidden="true" />
                            Ajukan produk
                        </button>
                    )}
                </div>

                {terkirim && (
                    <div
                        role="status"
                        className="mt-8 flex max-w-[44rem] flex-col items-start gap-4 rounded-lg border-[1.5px] border-navy bg-tint p-6 sm:p-8"
                    >
                        <CheckCircle2
                            className="size-9 text-navy"
                            strokeWidth={1.6}
                            aria-hidden="true"
                        />
                        <div className="flex flex-col gap-2">
                            <h3 className="font-display text-[1.375rem] font-bold text-navy">
                                Terima kasih, pengajuan terkirim.
                            </h3>
                            <p className="text-[1.0625rem] leading-relaxed text-ink">
                                Pengelola desa akan memeriksa produkmu. Bila
                                perlu, kami menghubungi lewat nomor WhatsApp
                                yang kamu tulis.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                setTerkirim(false);
                                setBuka(true);
                            }}
                            className={buttonClass('outline')}
                        >
                            Ajukan produk lain
                        </button>
                    </div>
                )}

                {buka && !terkirim && (
                    <form
                        id={id('form')}
                        onSubmit={kirim}
                        noValidate
                        aria-label="Formulir pengajuan produk"
                        className="relative mt-8 grid max-w-[56rem] gap-6 rounded-lg border border-stone bg-cream p-5 sm:p-8"
                    >
                        <div className="grid gap-6 sm:grid-cols-2">
                            <Kolom
                                id={id('pengaju_nama')}
                                label="Nama pemilik"
                                galat={form.errors.pengaju_nama}
                            >
                                <input
                                    type="text"
                                    autoComplete="name"
                                    className={fieldClass}
                                    {...teks('pengaju_nama')}
                                />
                            </Kolom>
                            <Kolom
                                id={id('usaha')}
                                label="Nama usaha"
                                galat={form.errors.usaha}
                                petunjuk="Contoh: Dapur Bu Sari."
                            >
                                <input
                                    type="text"
                                    className={fieldClass}
                                    {...teks('usaha')}
                                />
                            </Kolom>
                            <Kolom
                                id={id('nama')}
                                label="Nama produk"
                                galat={form.errors.nama}
                            >
                                <input
                                    type="text"
                                    className={fieldClass}
                                    {...teks('nama')}
                                />
                            </Kolom>
                            <Kolom
                                id={id('kategori')}
                                label="Kategori"
                                galat={form.errors.kategori}
                            >
                                <select
                                    className={cn(
                                        fieldClass,
                                        !form.data.kategori && 'text-ink-soft',
                                    )}
                                    {...teks('kategori')}
                                >
                                    <option value="" disabled>
                                        Pilih kategori
                                    </option>
                                    {kategori.map((k) => (
                                        <option
                                            key={k}
                                            value={k}
                                            className="text-ink"
                                        >
                                            {k}
                                        </option>
                                    ))}
                                </select>
                            </Kolom>
                            <Kolom
                                id={id('harga')}
                                label="Harga (Rp)"
                                opsional
                                galat={form.errors.harga}
                                petunjuk="Angka saja, misalnya 15000."
                            >
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    className={fieldClass}
                                    {...teks('harga')}
                                />
                            </Kolom>
                            <Kolom
                                id={id('satuan_harga')}
                                label="Satuan"
                                opsional
                                galat={form.errors.satuan_harga}
                                petunjuk="Contoh: per bungkus, per buah."
                            >
                                <input
                                    type="text"
                                    className={fieldClass}
                                    {...teks('satuan_harga')}
                                />
                            </Kolom>
                        </div>

                        <Kolom
                            id={id('deskripsi')}
                            label="Ceritakan produknya"
                            galat={form.errors.deskripsi}
                            petunjuk="Bahan, rasa, ukuran, atau cara pesan. Maksimal 600 karakter."
                        >
                            <textarea
                                rows={4}
                                maxLength={600}
                                className={cn(
                                    fieldClass,
                                    'min-h-28 resize-y py-3 leading-relaxed',
                                )}
                                {...teks('deskripsi')}
                            />
                        </Kolom>

                        <div className="grid gap-6 sm:grid-cols-2">
                            <Kolom
                                id={id('whatsapp')}
                                label="Nomor WhatsApp penjual"
                                galat={form.errors.whatsapp}
                                petunjuk="Pembeli memesan lewat nomor ini. Contoh: 0812 3456 7890."
                            >
                                <input
                                    type="tel"
                                    autoComplete="tel"
                                    className={fieldClass}
                                    {...teks('whatsapp')}
                                />
                            </Kolom>
                            <Kolom
                                id={id('foto')}
                                label="Foto produk"
                                galat={form.errors.foto}
                                petunjuk="Satu foto yang jelas. Foto dikecilkan otomatis."
                            >
                                <label
                                    className={cn(
                                        'flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border-[1.5px] border-dashed border-stone bg-white px-4 py-2 text-[0.9375rem] text-ink transition-colors focus-within:border-navy hover:border-navy',
                                        form.errors.foto && 'border-status-red',
                                    )}
                                >
                                    {pratinjau ? (
                                        <img
                                            src={pratinjau}
                                            alt=""
                                            className="size-12 shrink-0 object-cover"
                                        />
                                    ) : (
                                        <ImagePlus
                                            className="size-5 shrink-0 text-steel"
                                            aria-hidden="true"
                                        />
                                    )}
                                    <span>
                                        {memproses
                                            ? 'Mengecilkan foto…'
                                            : pratinjau
                                              ? 'Ganti foto'
                                              : 'Pilih foto'}
                                    </span>
                                    <input
                                        id={id('foto')}
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={pilihFoto}
                                        aria-invalid={!!form.errors.foto}
                                        aria-describedby={
                                            terhubung('foto') ??
                                            `${id('foto')}-hint`
                                        }
                                        className="sr-only"
                                    />
                                </label>
                            </Kolom>
                        </div>

                        <div className="flex flex-col gap-2">
                            <label className="flex items-start gap-3 text-[0.9375rem] leading-snug text-ink">
                                <input
                                    type="checkbox"
                                    name="setuju"
                                    checked={form.data.setuju}
                                    onChange={(e) =>
                                        form.setData('setuju', e.target.checked)
                                    }
                                    aria-invalid={!!form.errors.setuju}
                                    aria-describedby={terhubung('setuju')}
                                    className="mt-0.5 size-5 shrink-0 accent-navy"
                                />
                                Saya pemilik atau penjual produk ini, dan setuju
                                nama usaha, foto, harga, serta nomor WhatsApp
                                ditampilkan di situs desa.
                            </label>
                            {form.errors.setuju && (
                                <p
                                    id={`${id('setuju')}-error`}
                                    role="alert"
                                    className="text-[0.875rem] font-semibold text-status-red"
                                >
                                    {form.errors.setuju}
                                </p>
                            )}
                        </div>

                        {/* Kolom jebakan bot: tersembunyi dari pengunjung dan pembaca layar. */}
                        <div
                            aria-hidden="true"
                            className="absolute -left-[9999px] h-0 w-0 overflow-hidden"
                        >
                            <label>
                                Jangan diisi
                                <input
                                    type="text"
                                    name="website"
                                    tabIndex={-1}
                                    autoComplete="off"
                                    value={form.data.website}
                                    onChange={(e) =>
                                        form.setData('website', e.target.value)
                                    }
                                />
                            </label>
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <button
                                type="submit"
                                disabled={form.processing || memproses}
                                className={cn(
                                    buttonClass('primary', 'min-h-14 px-8'),
                                    'disabled:cursor-wait disabled:opacity-70',
                                )}
                            >
                                {form.processing
                                    ? 'Mengirim…'
                                    : 'Kirim pengajuan'}
                            </button>
                            <button
                                type="button"
                                onClick={() => setBuka(false)}
                                className={buttonClass('outline')}
                            >
                                Batal
                            </button>
                        </div>
                    </form>
                )}
            </Container>
        </section>
    );
}
