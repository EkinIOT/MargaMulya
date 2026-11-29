import { usePage } from '@inertiajs/react';
import { ArrowRight, X } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { AppLink, Container, ImportantBadge } from './primitives';

const STORAGE_KEY = 'mm-bar-ditutup';

function sudahDitutup(id: string | undefined): boolean {
    if (!id) {
        return false;
    }

    try {
        return window.sessionStorage.getItem(STORAGE_KEY) === id;
    } catch {
        return false;
    }
}

/**
 * Satu pengumuman terpenting, tampil di bawah navbar Beranda.
 * Bisa ditutup. Penutupan berlaku selama sesi browser dan hanya untuk
 * pengumuman itu, jadi pengumuman baru tetap muncul. Isinya tidak hilang
 * dari halaman Informasi Desa.
 */
export function AnnouncementBar() {
    const { pengumuman } = usePage().props;
    const item = pengumuman.find((entry) => entry.important) ?? pengumuman[0];
    const [ditutup, setDitutup] = useState<string | null>(() =>
        sudahDitutup(item?.id) ? (item?.id ?? null) : null,
    );

    if (!item || ditutup === item.id) {
        return null;
    }

    function tutup() {
        if (!item) {
            return;
        }

        setDitutup(item.id);

        try {
            window.sessionStorage.setItem(STORAGE_KEY, item.id);
        } catch {
            // Abaikan. Bar hanya mungkin muncul lagi di kunjungan berikutnya.
        }
    }

    const penting = item.important;

    return (
        <div
            className={cn(
                'border-b',
                penting
                    ? 'border-status-amber bg-status-amber'
                    : 'border-stone bg-tint',
            )}
        >
            <Container className="flex min-h-12 flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
                {penting ? (
                    <ImportantBadge inverse />
                ) : (
                    <span className="rounded-none bg-navy px-2 py-1 text-[0.75rem] font-semibold text-white">
                        Pengumuman
                    </span>
                )}
                <p
                    className={cn(
                        'order-2 min-w-0 flex-1 basis-full text-[0.9375rem] font-medium sm:order-none sm:basis-auto',
                        penting ? 'text-ink' : 'text-navy',
                    )}
                >
                    {item.title}
                    {item.isSample && (
                        <span
                            className={cn(
                                'ml-2 text-[0.8125rem] font-normal',
                                penting
                                    ? 'text-ink'
                                    : 'mm-muted text-ink-muted',
                            )}
                        >
                            (Data Contoh)
                        </span>
                    )}
                </p>
                <AppLink
                    href="/informasi-desa?tab=pengumuman"
                    className={cn(
                        'order-3 inline-flex min-h-10 items-center gap-1.5 text-[0.875rem] font-semibold underline decoration-[1.5px] underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 sm:order-none',
                        penting
                            ? 'text-ink outline-ink hover:text-status-amber-ink'
                            : 'text-navy outline-navy hover:text-steel',
                    )}
                >
                    Semua pengumuman
                    <ArrowRight className="size-4" aria-hidden="true" />
                </AppLink>
                <button
                    type="button"
                    onClick={tutup}
                    aria-label="Tutup pengumuman"
                    className={cn(
                        'order-1 -my-1 -mr-2 ml-auto inline-flex size-11 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 sm:order-none sm:ml-0',
                        penting
                            ? 'text-ink outline-ink hover:bg-black/10'
                            : 'text-navy outline-navy hover:bg-white/70',
                    )}
                >
                    <X className="size-5" aria-hidden="true" />
                </button>
            </Container>
        </div>
    );
}
