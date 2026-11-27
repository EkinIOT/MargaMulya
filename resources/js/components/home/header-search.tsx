import { router } from '@inertiajs/react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { SiteSearch } from './site-search';

/** Tombol Cari di header. Membuka jendela pencarian yang sama dengan kotak di Beranda. */
export function HeaderSearch({ compact = false }: { compact?: boolean }) {
    const [open, setOpen] = useState(false);

    // Tutup setelah pengunjung memilih hasil dan halaman berpindah.
    useEffect(() => router.on('navigate', () => setOpen(false)), []);

    return (
        <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
            <DialogPrimitive.Trigger
                className={cn(
                    'inline-flex min-h-11 items-center gap-2 rounded-lg border border-stone bg-white text-[0.875rem] font-semibold text-navy transition-colors hover:border-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy',
                    compact ? 'px-3' : 'px-4',
                )}
            >
                <Search className="size-4" aria-hidden="true" />
                <span className={compact ? 'sr-only' : undefined}>Cari</span>
            </DialogPrimitive.Trigger>
            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ink/60 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
                <DialogPrimitive.Content
                    data-lenis-prevent
                    className="mm-root mm-dialog fixed inset-x-3 top-3 z-50 max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-xl bg-cream p-5 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 sm:inset-x-auto sm:top-[12vh] sm:left-1/2 sm:w-[min(42rem,calc(100%-3rem))] sm:-translate-x-1/2 sm:p-7"
                >
                    <div className="mb-5 flex items-start justify-between gap-4">
                        <div>
                            <DialogPrimitive.Title className="font-display text-[1.375rem] font-bold text-navy">
                                Cari di situs desa
                            </DialogPrimitive.Title>
                            <DialogPrimitive.Description className="mm-muted mt-1 text-[0.9375rem] text-ink-muted">
                                Halaman, pengumuman, berita, dan agenda.
                            </DialogPrimitive.Description>
                        </div>
                        <DialogPrimitive.Close className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-ink transition-colors hover:bg-wash">
                            <X className="size-5" aria-hidden="true" />
                            <span className="sr-only">Tutup pencarian</span>
                        </DialogPrimitive.Close>
                    </div>
                    <SiteSearch inputId="cari-header" inline autoFocus />
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}
