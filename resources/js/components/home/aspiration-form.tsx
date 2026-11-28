import { useForm } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import { useId, useState } from 'react';
import { aspirationCategories } from '@/data/homepage';
import { cn } from '@/lib/utils';
import { buttonClass } from './primitives';

const MAX_MESSAGE = 2000;

const fieldClass =
    'block min-h-12 w-full rounded-lg border-[1.5px] border-stone bg-white px-4 text-[1rem] text-ink transition-colors placeholder:text-ink-soft focus:border-navy aria-invalid:border-status-red';

function Field({
    id,
    label,
    optional,
    error,
    hint,
    children,
}: {
    id: string;
    label: string;
    optional?: boolean;
    error?: string;
    hint?: string;
    children: React.ReactNode;
}) {
    return (
        <div className="flex flex-col gap-2">
            <label
                htmlFor={id}
                className="text-[0.9375rem] font-semibold text-ink"
            >
                {label}
                {optional && (
                    <span className="mm-muted ml-1.5 font-normal text-ink-muted">
                        (boleh dikosongkan)
                    </span>
                )}
            </label>
            {children}
            {hint && !error && (
                <p
                    id={`${id}-hint`}
                    className="mm-muted text-[0.8125rem] text-ink-muted"
                >
                    {hint}
                </p>
            )}
            {error && (
                <p
                    id={`${id}-error`}
                    role="alert"
                    className="text-[0.875rem] font-semibold text-status-red"
                >
                    {error}
                </p>
            )}
        </div>
    );
}

/** Formulir aspirasi. Terkirim ke POST /kontak dan tersimpan di tabel `aspirasi`. */
export function AspirationForm() {
    const baseId = useId();
    const [sent, setSent] = useState(false);
    const form = useForm({
        nama: '',
        kontak: '',
        kategori: '',
        pesan: '',
        website: '',
    });

    const ids = {
        nama: `${baseId}-nama`,
        kontak: `${baseId}-kontak`,
        kategori: `${baseId}-kategori`,
        pesan: `${baseId}-pesan`,
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.post('/kontak', {
            preserveScroll: true,
            onSuccess: () => {
                form.reset();
                setSent(true);
            },
        });
    };

    if (sent) {
        return (
            <div
                role="status"
                className="flex flex-col items-start gap-5 rounded-lg border-[1.5px] border-navy bg-tint p-8"
            >
                <CheckCircle2
                    className="size-9 text-navy"
                    strokeWidth={1.6}
                    aria-hidden="true"
                />
                <div className="flex flex-col gap-2">
                    <h3 className="font-display text-[1.5rem] font-bold text-navy">
                        Terima kasih, aspirasi terkirim.
                    </h3>
                    <p className="text-[1.0625rem] leading-relaxed text-ink">
                        Pesanmu tersimpan dan akan dibaca pengelola desa. Kalau
                        kamu menulis kontak, kami hanya memakainya untuk
                        menanggapi pesan ini.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setSent(false)}
                    className={buttonClass('outline')}
                >
                    Kirim aspirasi lain
                </button>
            </div>
        );
    }

    const remaining = MAX_MESSAGE - form.data.pesan.length;

    return (
        <form
            onSubmit={submit}
            noValidate
            className="flex flex-col gap-6"
            aria-label="Formulir aspirasi"
        >
            <div className="grid gap-6 sm:grid-cols-2">
                <Field
                    id={ids.nama}
                    label="Nama"
                    optional
                    error={form.errors.nama}
                >
                    <input
                        id={ids.nama}
                        type="text"
                        name="nama"
                        autoComplete="name"
                        value={form.data.nama}
                        onChange={(e) => form.setData('nama', e.target.value)}
                        aria-invalid={!!form.errors.nama}
                        aria-describedby={
                            form.errors.nama ? `${ids.nama}-error` : undefined
                        }
                        className={fieldClass}
                    />
                </Field>
                <Field
                    id={ids.kontak}
                    label="Kontak"
                    optional
                    error={form.errors.kontak}
                    hint="Nomor WhatsApp atau email, jika ingin ditanggapi."
                >
                    <input
                        id={ids.kontak}
                        type="text"
                        name="kontak"
                        autoComplete="off"
                        value={form.data.kontak}
                        onChange={(e) => form.setData('kontak', e.target.value)}
                        aria-invalid={!!form.errors.kontak}
                        aria-describedby={
                            form.errors.kontak
                                ? `${ids.kontak}-error`
                                : `${ids.kontak}-hint`
                        }
                        className={fieldClass}
                    />
                </Field>
            </div>

            <Field
                id={ids.kategori}
                label="Kategori"
                error={form.errors.kategori}
            >
                <select
                    id={ids.kategori}
                    name="kategori"
                    value={form.data.kategori}
                    onChange={(e) => form.setData('kategori', e.target.value)}
                    aria-invalid={!!form.errors.kategori}
                    aria-describedby={
                        form.errors.kategori
                            ? `${ids.kategori}-error`
                            : undefined
                    }
                    className={cn(
                        fieldClass,
                        !form.data.kategori && 'text-ink-soft',
                    )}
                >
                    <option value="" disabled>
                        Pilih kategori
                    </option>
                    {aspirationCategories.map((name) => (
                        <option key={name} value={name} className="text-ink">
                            {name}
                        </option>
                    ))}
                </select>
            </Field>

            <Field
                id={ids.pesan}
                label="Pesan"
                error={form.errors.pesan}
                hint={`Tulis minimal 10 karakter. Sisa ${remaining.toLocaleString('id-ID')} karakter.`}
            >
                <textarea
                    id={ids.pesan}
                    name="pesan"
                    rows={6}
                    maxLength={MAX_MESSAGE}
                    value={form.data.pesan}
                    onChange={(e) => form.setData('pesan', e.target.value)}
                    aria-invalid={!!form.errors.pesan}
                    aria-describedby={
                        form.errors.pesan
                            ? `${ids.pesan}-error`
                            : `${ids.pesan}-hint`
                    }
                    className={cn(
                        fieldClass,
                        'min-h-40 resize-y py-3 leading-relaxed',
                    )}
                />
            </Field>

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

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-2">
                <button
                    type="submit"
                    disabled={form.processing}
                    className={cn(
                        buttonClass(
                            'primary',
                            'min-h-14 px-8 text-[1.0625rem]',
                        ),
                        'disabled:cursor-wait disabled:opacity-70',
                    )}
                >
                    {form.processing ? 'Mengirim…' : 'Kirim aspirasi'}
                </button>
                <p className="mm-muted max-w-[22rem] text-[0.8125rem] leading-snug text-ink-muted">
                    Jangan menulis data pribadi yang sensitif, seperti nomor KTP
                    atau rekening.
                </p>
            </div>
        </form>
    );
}
