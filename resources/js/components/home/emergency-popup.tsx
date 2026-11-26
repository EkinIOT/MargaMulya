import { usePage } from '@inertiajs/react';
import { ExternalLink, MessageSquareWarning, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    AppLink,
    buttonClass,
    ImportantBadge,
    SampleBadge,
    textLinkClass,
} from './primitives';

const STORAGE_KEY = 'mm-popup-dilihat';
/** Jeda supaya pop-up tidak bertabrakan dengan layar pemuatan awal. */
const DELAY_MS = 1800;

/**
 * Pop-up untuk pengumuman darurat, misalnya imbauan rob.
 * Hanya pengumuman bertanda "pop-up" di CMS yang tampil. Muncul sekali per
 * kunjungan. Setelah ditutup, pengumumannya tetap ada di bar dan daftar.
 */
export function EmergencyPopup() {
    const { pengumuman } = usePage().props;
    const item = pengumuman.find((entry) => entry.popup);
    const id = item?.id;
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!id) {
            return;
        }

        let sudahDilihat = false;

        try {
            sudahDilihat = window.sessionStorage.getItem(STORAGE_KEY) === id;
        } catch {
            // Penyimpanan diblokir. Pop-up tetap tampil sekali di halaman ini.
        }

        if (sudahDilihat) {
            return;
        }

        const timer = window.setTimeout(() => setOpen(true), DELAY_MS);

        return () => window.clearTimeout(timer);
    }, [id]);

    function handleOpenChange(next: boolean) {
        setOpen(next);

        if (!next && id) {
            try {
                window.sessionStorage.setItem(STORAGE_KEY, id);
            } catch {
                // Abaikan. Pop-up hanya mungkin muncul lagi di kunjungan berikutnya.
            }
        }
    }

    if (!item) {
        return null;
    }

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent
                showCloseButton={false}
                className="max-h-[calc(100dvh-2rem)] gap-0 overflow-y-auto rounded-xl border-[1.5px] border-status-amber bg-cream p-0 text-ink shadow-xl sm:max-w-[34rem]"
            >
                <div className="flex items-center justify-between gap-3 border-b border-status-amber bg-status-amber-soft px-6 py-4">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <ImportantBadge />
                        <time className="text-[0.875rem] font-semibold text-status-amber-ink">
                            {item.date}
                        </time>
                    </div>
                    <DialogClose
                        aria-label="Tutup pengumuman"
                        className="-mr-2 inline-flex size-11 items-center justify-center rounded-lg text-navy transition-colors hover:bg-white/70 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-navy"
                    >
                        <X className="size-5" aria-hidden="true" />
                    </DialogClose>
                </div>

                <div className="px-6 pt-6 pb-2">
                    <DialogTitle className="font-display text-[1.5rem] leading-snug font-bold text-navy">
                        {item.title}
                    </DialogTitle>
                    <DialogDescription className="mm-muted mt-3 text-[1.0625rem] leading-[1.65] text-ink-muted">
                        {item.body}
                    </DialogDescription>
                    {item.isSample && (
                        <SampleBadge className="mt-4">Data Contoh</SampleBadge>
                    )}
                </div>

                <div className="flex flex-col gap-3 px-6 pt-4 pb-6">
                    <AppLink
                        href="/kontak"
                        className={buttonClass('navy', 'w-full')}
                    >
                        <MessageSquareWarning
                            className="size-5"
                            aria-hidden="true"
                        />
                        Lapor ke perangkat desa
                    </AppLink>
                    <div className="flex flex-wrap items-center justify-between gap-x-4">
                        <a
                            href="https://www.bmkg.go.id/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className={textLinkClass()}
                        >
                            Peringatan resmi BMKG
                            <ExternalLink
                                className="size-4"
                                aria-hidden="true"
                            />
                            <span className="sr-only">
                                (membuka situs baru)
                            </span>
                        </a>
                        <AppLink
                            href="/informasi-desa?tab=pengumuman"
                            className={textLinkClass()}
                        >
                            Semua pengumuman
                        </AppLink>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
