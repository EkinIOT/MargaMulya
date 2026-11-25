import { Link, usePage } from '@inertiajs/react';
import { Leaf, Menu, X } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { navItems, site } from '@/data/homepage';
import { cn } from '@/lib/utils';

type NavbarProps = {
    easyRead: boolean;
    onToggleEasyRead: () => void;
};

/** Rute aktif tanpa query string, supaya `/kegiatan?x=1` tetap menandai Kegiatan. */
function useActivePath() {
    const { url } = usePage();

    return url.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
}

export function Wordmark({
    tone = 'dark',
    className,
}: {
    tone?: 'dark' | 'light';
    className?: string;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-2 font-display font-extrabold tracking-[-0.02em]',
                tone === 'dark' ? 'text-forest' : 'text-white',
                className,
            )}
        >
            <Leaf
                className="size-[1.1em]"
                strokeWidth={1.8}
                aria-hidden="true"
            />
            Ruang Mulya
        </span>
    );
}

/** Garis tipis di dasar navbar yang memanjang mengikuti posisi gulir. */
function ScrollProgress() {
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 120,
        damping: 24,
        restDelta: 0.001,
    });

    if (reduce) {
        return null;
    }

    return (
        <motion.span
            aria-hidden="true"
            style={{ scaleX }}
            className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-forest"
        />
    );
}

export function SiteNavbar({ easyRead, onToggleEasyRead }: NavbarProps) {
    const active = useActivePath();
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });

        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    // Tutup menu dengan Escape dan pindahkan fokus ke tautan pertama saat dibuka.
    useEffect(() => {
        if (!open) {
            return;
        }

        menuRef.current?.querySelector<HTMLAnchorElement>('a')?.focus();

        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
                toggleRef.current?.focus();
            }
        };

        const onResize = () => {
            if (window.innerWidth >= 1280) {
                setOpen(false);
            }
        };

        document.addEventListener('keydown', onKey);
        window.addEventListener('resize', onResize);

        return () => {
            document.removeEventListener('keydown', onKey);
            window.removeEventListener('resize', onResize);
        };
    }, [open]);

    return (
        <header
            className={cn(
                'sticky top-0 z-40 bg-cream transition-[border-color,box-shadow] duration-300',
                scrolled || open
                    ? 'border-b border-stone'
                    : 'border-b border-transparent',
            )}
        >
            <a
                href="#konten"
                className="sr-only rounded-md bg-forest px-4 py-3 font-semibold text-white focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50"
            >
                Lewati ke konten utama
            </a>

            <div className="mx-auto flex h-[4.5rem] max-w-[1280px] items-center justify-between gap-6 px-5 sm:px-8">
                <Link
                    href="/"
                    className="shrink-0 text-[1.125rem] no-underline"
                    aria-label={`${site.name}, ke Beranda`}
                >
                    <Wordmark />
                </Link>

                <nav aria-label="Menu utama" className="hidden xl:block">
                    <ul className="flex items-center gap-0.5">
                        {navItems.map((item) => {
                            const isActive = active === item.href;

                            return (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        aria-current={
                                            isActive ? 'page' : undefined
                                        }
                                        className={cn(
                                            'relative inline-flex min-h-11 items-center px-2.5 text-[0.875rem] no-underline transition-colors duration-200',
                                            'after:absolute after:inset-x-2.5 after:bottom-1.5 after:h-[2px] after:origin-left after:bg-leaf after:transition-transform after:duration-300',
                                            isActive
                                                ? 'font-semibold text-forest after:scale-x-100'
                                                : 'text-ink after:scale-x-0 hover:text-forest hover:after:scale-x-100',
                                        )}
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div className="flex shrink-0 items-center gap-2">
                    <button
                        type="button"
                        onClick={onToggleEasyRead}
                        aria-pressed={easyRead}
                        title="Perbesar huruf dan tingkatkan kontras"
                        className={cn(
                            'inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-[0.8125rem] font-semibold transition-colors duration-200',
                            easyRead
                                ? 'border-forest bg-forest text-white'
                                : 'border-forest/70 text-forest hover:bg-stone',
                        )}
                    >
                        <span
                            aria-hidden="true"
                            className="font-display text-[0.9375rem] leading-none"
                        >
                            Aa
                        </span>
                        <span className="hidden sm:inline">
                            Mode Mudah Baca
                        </span>
                        <span className="sr-only sm:hidden">
                            Mode Mudah Baca
                        </span>
                    </button>

                    <button
                        ref={toggleRef}
                        type="button"
                        onClick={() => setOpen((value) => !value)}
                        aria-expanded={open}
                        aria-controls="menu-seluler"
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-stone bg-white px-3 text-[0.8125rem] font-semibold text-ink transition-colors hover:border-forest xl:hidden"
                    >
                        {open ? (
                            <X className="size-4" aria-hidden="true" />
                        ) : (
                            <Menu className="size-4" aria-hidden="true" />
                        )}
                        {open ? 'Tutup' : 'Menu'}
                    </button>
                </div>
            </div>

            <ScrollProgress />

            <div
                id="menu-seluler"
                ref={menuRef}
                data-lenis-prevent
                hidden={!open}
                className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-stone bg-cream xl:hidden"
            >
                <nav
                    aria-label="Menu seluler"
                    className="mx-auto max-w-[1280px] px-5 pt-2 pb-6 sm:px-8"
                >
                    <ul className="grid sm:grid-cols-2 sm:gap-x-8">
                        {navItems.map((item, index) => {
                            const isActive = active === item.href;

                            return (
                                <li
                                    key={item.href}
                                    className="border-b border-stone"
                                >
                                    <Link
                                        href={item.href}
                                        onClick={() => setOpen(false)}
                                        aria-current={
                                            isActive ? 'page' : undefined
                                        }
                                        className={cn(
                                            'flex min-h-13 items-center gap-4 py-3 text-[1.0625rem] no-underline',
                                            isActive
                                                ? 'font-semibold text-forest'
                                                : 'text-ink hover:text-forest',
                                        )}
                                    >
                                        <span className="w-6 font-display text-[0.8125rem] font-semibold text-moss tabular-nums">
                                            {String(index + 1).padStart(2, '0')}
                                        </span>
                                        {item.label}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>
            </div>
        </header>
    );
}
