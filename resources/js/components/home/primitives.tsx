import { Link } from '@inertiajs/react';
import { TriangleAlert } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { prefersReducedMotion, useInView } from '@/hooks/use-in-view';
import { cn } from '@/lib/utils';
import {
    ArusTengah,
    CoastOrnament,
    SandRule,
    type CoastShape,
} from './ornaments';

/* ------------------------------------------------------------------ */
/* Reveal: muncul perlahan saat masuk layar (motion)                   */
/* ------------------------------------------------------------------ */

const revealTags = {
    div: motion.div,
    section: motion.section,
    figure: motion.figure,
    article: motion.article,
    li: motion.li,
} as const;

type RevealProps = {
    as?: keyof typeof revealTags;
    children: ReactNode;
    className?: string;
    /** Jeda dalam milidetik untuk efek berurutan. */
    delay?: number;
    id?: string;
};

export function Reveal({
    as = 'div',
    children,
    className,
    delay = 0,
    id,
}: RevealProps) {
    const reduce = useReducedMotion();
    const Tag = revealTags[as];

    return (
        <Tag
            id={id}
            className={className}
            initial={reduce ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -8% 0px' }}
            transition={{
                duration: 0.7,
                delay: delay / 1000,
                ease: [0.2, 0.7, 0.2, 1],
            }}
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
                'text-[0.8125rem] font-semibold tracking-[0.12em] uppercase',
                tone === 'light' ? 'text-terra-deep' : 'text-sand',
                className,
            )}
        >
            {children}
        </p>
    );
}

/* ------------------------------------------------------------------ */
/* Judul section: satu gagasan, satu paragraf                          */
/* ------------------------------------------------------------------ */

export function SectionHeading({
    eyebrow,
    title,
    description,
    id,
    tone = 'light',
    badge,
    className,
}: {
    eyebrow: string;
    title: ReactNode;
    description?: string;
    id?: string;
    tone?: 'light' | 'dark';
    badge?: ReactNode;
    className?: string;
}) {
    const dark = tone === 'dark';

    return (
        <div className={cn('flex max-w-[40rem] flex-col gap-5', className)}>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <Eyebrow tone={tone}>{eyebrow}</Eyebrow>
                {badge}
            </div>
            <h2
                id={id}
                className={cn(
                    'font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.12] font-bold tracking-[-0.01em] text-balance',
                    dark ? 'text-white' : 'text-navy',
                )}
            >
                {title}
            </h2>
            <SandRule dark={dark} />
            {description && (
                <p
                    className={cn(
                        'text-[1.0625rem] leading-[1.65] sm:text-[1.125rem]',
                        dark
                            ? 'mm-muted-dark text-mist-soft'
                            : 'mm-muted text-ink-muted',
                    )}
                >
                    {description}
                </p>
            )}
        </div>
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
                'inline-flex items-center gap-2 rounded-none border-[1.5px] border-dashed px-3 py-1.5 text-[0.75rem] leading-none font-semibold',
                tone === 'light'
                    ? 'border-ink-muted bg-white text-ink-muted'
                    : 'border-sand text-sand',
                className,
            )}
        >
            <span
                aria-hidden="true"
                className={cn(
                    'size-[7px] rounded-full',
                    tone === 'light' ? 'bg-ink-muted' : 'bg-sand',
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
                'mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12',
                className,
            )}
        >
            {children}
        </div>
    );
}

/* ------------------------------------------------------------------ */
/* Gaya tombol dan tautan                                              */
/* ------------------------------------------------------------------ */

type ButtonVariant = 'primary' | 'light' | 'navy' | 'outline' | 'outline-light';

const buttonVariants: Record<ButtonVariant, string> = {
    primary: 'bg-terra text-white hover:bg-terra-deep',
    light: 'bg-sand text-navy-deep hover:bg-white',
    navy: 'bg-navy text-white hover:bg-navy-deep',
    outline:
        'border-[1.5px] border-navy text-navy hover:bg-navy hover:text-white',
    'outline-light':
        'border-[1.5px] border-white text-white hover:bg-white hover:text-navy',
};

export function buttonClass(
    variant: ButtonVariant = 'primary',
    className?: string,
) {
    return cn(
        'group/btn inline-flex min-h-12 items-center justify-center gap-2.5 rounded-lg px-6 text-[0.9375rem] font-semibold no-underline transition-colors duration-200',
        buttonVariants[variant],
        className,
    );
}

/** Tautan teks bergaris bawah dengan panah, untuk aksi kedua. */
export function textLinkClass(className?: string) {
    return cn(
        'inline-flex min-h-11 items-center gap-1.5 text-[1.0625rem] font-semibold text-navy underline decoration-[1.5px] underline-offset-[6px] transition-colors hover:text-steel',
        className,
    );
}

/* ------------------------------------------------------------------ */
/* Tautan: halaman internal lewat Inertia, sisanya tautan biasa        */
/* ------------------------------------------------------------------ */

type AppLinkProps = {
    href: string;
    children: ReactNode;
    className?: string;
    target?: string;
    rel?: string;
};

export function AppLink({ href, children, ...props }: AppLinkProps) {
    if (href.startsWith('/')) {
        return (
            <Link href={href} prefetch className={props.className}>
                {children}
            </Link>
        );
    }

    return (
        <a href={href} {...props}>
            {children}
        </a>
    );
}

/* ------------------------------------------------------------------ */
/* Kepala halaman untuk halaman selain Beranda                         */
/* ------------------------------------------------------------------ */

export function PageHeader({
    eyebrow,
    title,
    description,
    badge,
    ornament = 5,
    children,
}: {
    eyebrow: string;
    title: ReactNode;
    description?: string;
    badge?: ReactNode;
    ornament?: CoastShape;
    children?: ReactNode;
}) {
    return (
        <header className="relative mb-8 overflow-hidden border-b border-stone bg-wash pt-6 pb-8 sm:mb-10 sm:pt-8 sm:pb-10 lg:pt-8 lg:pb-12">
            <CoastOrnament shape={ornament} corner="top-right" tone="wash" />
            <ArusTengah variant={2} tone="wash" posisi="bawah" />
            <Container className="relative">
                <nav aria-label="Jejak halaman" className="mb-8">
                    <ol className="flex items-center gap-2 text-[0.875rem] text-ink-muted">
                        <li>
                            <Link
                                href="/"
                                className="mm-muted inline-flex min-h-11 items-center underline-offset-4 hover:text-navy hover:underline"
                            >
                                Beranda
                            </Link>
                        </li>
                        <li aria-hidden="true">/</li>
                        <li
                            aria-current="page"
                            className="font-semibold text-navy"
                        >
                            {eyebrow}
                        </li>
                    </ol>
                </nav>
                <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-x-6">
                    <div className="flex max-w-[42rem] flex-col gap-5 lg:col-span-8">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            <Eyebrow>{eyebrow}</Eyebrow>
                            {badge}
                        </div>
                        <h1 className="font-display text-[clamp(1.875rem,3.4vw,2.5rem)] leading-[1.08] font-bold tracking-[-0.01em] text-balance text-navy">
                            {title}
                        </h1>
                        {description && (
                            <p className="mm-muted text-[1.0625rem] leading-[1.65] text-ink-muted sm:text-[1.1875rem]">
                                {description}
                            </p>
                        )}
                    </div>
                    {children && (
                        <div className="lg:col-span-4">{children}</div>
                    )}
                </div>
            </Container>
        </header>
    );
}

/* ------------------------------------------------------------------ */
/* Label Penting: navy, sama dengan warna utama. `inverse` untuk latar navy. */
/* ------------------------------------------------------------------ */

export function ImportantBadge({
    className,
    inverse = false,
}: {
    className?: string;
    inverse?: boolean;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-none px-2 py-1 text-[0.75rem] font-semibold',
                inverse
                    ? 'bg-white text-status-amber-ink'
                    : 'bg-status-amber text-ink',
                className,
            )}
        >
            <TriangleAlert className="size-3.5" aria-hidden="true" />
            Penting
        </span>
    );
}
