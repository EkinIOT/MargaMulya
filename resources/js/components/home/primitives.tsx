import { useEffect, useState } from 'react';
import type { ElementType, ReactNode } from 'react';
import { prefersReducedMotion, useInView } from '@/hooks/use-in-view';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Reveal: muncul perlahan saat masuk layar                            */
/* ------------------------------------------------------------------ */

type RevealProps = {
    as?: ElementType;
    children: ReactNode;
    className?: string;
    /** Jeda dalam milidetik untuk efek berurutan. */
    delay?: number;
    id?: string;
};

export function Reveal({
    as: Tag = 'div',
    children,
    className,
    delay = 0,
    id,
}: RevealProps) {
    const { ref, inView } = useInView<HTMLElement>();

    return (
        <Tag
            ref={ref}
            id={id}
            data-visible={inView}
            className={cn('mm-reveal', className)}
            style={delay ? { transitionDelay: `${delay}ms` } : undefined}
        >
            {children}
        </Tag>
    );
}

/* ------------------------------------------------------------------ */
/* CountUp: angka berjalan saat terlihat                               */
/* ------------------------------------------------------------------ */

const formatters = new Map<number, Intl.NumberFormat>();

export function formatNumber(value: number, decimals = 0) {
    let formatter = formatters.get(decimals);

    if (!formatter) {
        formatter = new Intl.NumberFormat('id-ID', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
        });
        formatters.set(decimals, formatter);
    }

    return formatter.format(value);
}

export function formatRupiah(value: number) {
    return `Rp${formatNumber(value)}`;
}

type CountUpProps = {
    value: number;
    decimals?: number;
    duration?: number;
    className?: string;
};

/**
 * Teks akhir dirender tak terlihat untuk mengunci lebar, sehingga angka
 * yang berjalan tidak menggeser tata letak. Pembaca layar hanya
 * mendengar angka akhir.
 */
export function CountUp({
    value,
    decimals = 0,
    duration = 1400,
    className,
}: CountUpProps) {
    const { ref, inView } = useInView<HTMLSpanElement>({ threshold: 0.5 });
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        if (!inView) {
            return;
        }

        if (prefersReducedMotion()) {
            setCurrent(value);

            return;
        }

        let frame = 0;
        const start = performance.now();

        const tick = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCurrent(value * eased);

            if (progress < 1) {
                frame = requestAnimationFrame(tick);
            }
        };

        frame = requestAnimationFrame(tick);

        return () => cancelAnimationFrame(frame);
    }, [inView, value, duration]);

    const finalText = formatNumber(value, decimals);

    return (
        <span
            ref={ref}
            className={cn('relative inline-block tabular-nums', className)}
        >
            <span className="invisible" aria-hidden="true">
                {finalText}
            </span>
            <span className="absolute inset-0 text-left" aria-hidden="true">
                {formatNumber(current, decimals)}
            </span>
            <span className="sr-only">{finalText}</span>
        </span>
    );
}

/* ------------------------------------------------------------------ */
/* Teks kecil penanda bagian                                           */
/* ------------------------------------------------------------------ */

export function Eyebrow({
    children,
    className,
    tone = 'light',
}: {
    children: ReactNode;
    className?: string;
    tone?: 'light' | 'dark';
}) {
    return (
        <p
            className={cn(
                'flex items-center gap-3 text-[0.8125rem] font-semibold tracking-[0.08em] uppercase',
                tone === 'light' ? 'text-terra-deep' : 'text-terra-soft',
                className,
            )}
        >
            <span
                aria-hidden="true"
                className={cn(
                    'h-px w-8',
                    tone === 'light' ? 'bg-terra' : 'bg-terra-soft',
                )}
            />
            {children}
        </p>
    );
}

/* ------------------------------------------------------------------ */
/* Label Data Contoh                                                   */
/* ------------------------------------------------------------------ */

export function SampleBadge({
    children = 'Data Contoh',
    className,
    tone = 'light',
}: {
    children?: ReactNode;
    className?: string;
    tone?: 'light' | 'dark';
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-[4px] border px-2 py-1 text-[0.75rem] leading-none font-semibold',
                tone === 'light'
                    ? 'border-terra-deep/40 bg-white text-terra-deep'
                    : 'border-terra-soft/50 text-terra-soft',
                className,
            )}
        >
            <span
                aria-hidden="true"
                className={cn(
                    'size-1.5 rounded-full',
                    tone === 'light' ? 'bg-terra-deep' : 'bg-terra-soft',
                )}
            />
            {children}
        </span>
    );
}

/* ------------------------------------------------------------------ */
/* Kontainer halaman                                                   */
/* ------------------------------------------------------------------ */

export function Container({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'mx-auto w-full max-w-[1280px] px-5 sm:px-8',
                className,
            )}
        >
            {children}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Gaya tombol                                                         */
/* ------------------------------------------------------------------ */

type ButtonVariant = 'forest' | 'outline' | 'terra' | 'outline-light' | 'cream';

const buttonVariants: Record<ButtonVariant, string> = {
    forest: 'bg-forest text-white hover:bg-forest-deep',
    outline:
        'border border-forest text-forest hover:bg-forest hover:text-white',
    terra: 'bg-terra-strong text-white hover:bg-terra-deep',
    'outline-light':
        'border border-white/55 text-white hover:border-white hover:bg-white/10',
    cream: 'bg-cream text-forest hover:bg-stone',
};

export function buttonClass(
    variant: ButtonVariant = 'forest',
    className?: string,
) {
    return cn(
        'group/btn inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 text-[0.9375rem] font-semibold no-underline transition-colors duration-200',
        buttonVariants[variant],
        className,
    );
}
