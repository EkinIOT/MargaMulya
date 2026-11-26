import { cn } from '@/lib/utils';

/**
 * Tombol Mode Mudah Baca. Melayang di kiri bawah supaya tidak memenuhi navbar,
 * dan tetap terjangkau di halaman mana pun. Tombol Tanya Desa ada di kanan bawah.
 */
export function EasyReadButton({
    enabled,
    onToggle,
}: {
    enabled: boolean;
    onToggle: () => void;
}) {
    return (
        <button
            type="button"
            onClick={onToggle}
            aria-pressed={enabled}
            title="Perbesar huruf dan tingkatkan kontras"
            className={cn(
                'fixed bottom-4 left-4 z-40 inline-flex min-h-12 items-center gap-2 rounded-full border-2 px-4 text-[0.875rem] font-semibold shadow-[0_10px_28px_-10px_rgba(25,59,80,0.5)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy sm:bottom-5 sm:left-5',
                enabled
                    ? 'border-navy bg-navy text-white'
                    : 'border-navy bg-white text-navy hover:bg-wash',
            )}
        >
            <span
                aria-hidden="true"
                className="font-display text-[1.0625rem] leading-none"
            >
                Aa
            </span>
            <span className="hidden sm:inline">Mode Mudah Baca</span>
            <span className="sr-only sm:hidden">Mode Mudah Baca</span>
        </button>
    );
}
