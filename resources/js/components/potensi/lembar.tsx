import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/**
 * Lembar detail: panel dari bawah di HP, kotak di tengah layar di layar lebar.
 * Dipakai untuk detail produk dan detail destinasi. Fokus kembali ke pemicu saat ditutup.
 */
export function Lembar({
    open,
    onClose,
    judul,
    deskripsi,
    children,
    className,
}: {
    open: boolean;
    onClose: () => void;
    judul: string;
    /** Teks untuk pembaca layar. */
    deskripsi: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <DialogPrimitive.Root
            open={open}
            onOpenChange={(buka) => !buka && onClose()}
        >
            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay
                    data-lenis-prevent
                    className="fixed inset-0 z-50 bg-ink/70 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
                />
                <DialogPrimitive.Content
                    data-lenis-prevent
                    className={cn(
                        'mm-root mm-dialog fixed inset-x-0 bottom-0 z-50 max-h-[94dvh] overflow-y-auto rounded-t-2xl bg-cream text-ink data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:max-h-[90dvh] sm:w-[min(60rem,calc(100%-3rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl',
                        className,
                    )}
                >
                    <DialogPrimitive.Title className="sr-only">
                        {judul}
                    </DialogPrimitive.Title>
                    <DialogPrimitive.Description className="sr-only">
                        {deskripsi}
                    </DialogPrimitive.Description>
                    {children}
                    <DialogPrimitive.Close
                        className="absolute top-3 right-3 z-10 inline-flex size-11 items-center justify-center rounded-full bg-cream text-ink shadow-sm transition-colors hover:bg-stone"
                        aria-label="Tutup"
                    >
                        <X className="size-5" aria-hidden="true" />
                    </DialogPrimitive.Close>
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}
