import { useGulirRingkas } from '@/hooks/use-gulir-ringkas';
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
    const ringkas = useGulirRingkas();

    return (
        <button
            type="button"
            onClick={onToggle}
            aria-pressed={enabled}
            data-petunjuk-tombol="mudah-baca"
            title="Perbesar huruf dan tingkatkan kontras"
            className={cn(
                'fixed bottom-3 left-3 z-40 inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-full border-2 px-3 text-[0.875rem] font-semibold shadow-[0_10px_28px_-10px_rgba(25,59,80,0.5)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy sm:bottom-5 sm:left-5 sm:px-4',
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
            <span
                className={cn(ringkas ? 'sr-only' : 'sr-only sm:not-sr-only')}
            >
                Mode Mudah Baca
            </span>
        </button>
    );
}
