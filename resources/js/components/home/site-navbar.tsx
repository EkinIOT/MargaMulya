import { Link, usePage } from '@inertiajs/react';
import { ChevronDown, Leaf, Menu, X } from 'lucide-react';
import {
    motion,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
} from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { navItems, site } from '@/data/homepage';
import type { NavItem } from '@/data/homepage';
import { cn } from '@/lib/utils';

type NavbarProps = {
    easyRead: boolean;
    onToggleEasyRead: () => void;
};

/**
 * `path`: rute tanpa query, untuk menandai menu induk.
 * `full`: rute dengan query, untuk menandai submenu seperti `?tab=agenda`.
 */
function useActiveUrl() {
    const { url } = usePage();
    const [pathPart, query = ''] = url.split('#')[0].split('?');
    const path = pathPart.replace(/\/+$/, '') || '/';

    return { path, full: query ? `${path}?${query}` : path };
}

function isItemActive(item: NavItem, path: string) {
    return (
        path === item.href ||
        (item.children ?? []).some((child) => child.href === path)
    );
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
                'inline-flex items-center gap-2 font-display font-bold tracking-[-0.01em]',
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
    // Sembunyikan sisa garis saat halaman berada di paling atas.
    const opacity = useTransform(scaleX, (value) => (value < 0.01 ? 0 : 1));

    if (reduce) {
        return null;
    }

    return (
        <motion.span
            aria-hidden="true"
            style={{ scaleX, opacity }}
            className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-forest"
        />
    );
}

/** Menu tarik-turun di desktop: buka dengan klik atau arahkan kursor. */
function NavDropdown({
    item,
    active,
    activeFull,
}: {
    item: NavItem;
    active: boolean;
    activeFull: string;
}) {
    const [open, setOpen] = useState(false);
    const wrapRef = useRef<HTMLLIElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const closeTimer = useRef<number | undefined>(undefined);
    const panelId = `submenu-${item.href.replace(/\W+/g, '') || 'beranda'}`;

    useEffect(() => {
        if (!open) {
            return;
        }

        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
                buttonRef.current?.focus();
            }
        };
        const onPointer = (event: PointerEvent) => {
            if (!wrapRef.current?.contains(event.target as Node)) {
                setOpen(false);
            }
        };

        document.addEventListener('keydown', onKey);
        document.addEventListener('pointerdown', onPointer);

        return () => {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('pointerdown', onPointer);
        };
    }, [open]);

    const hoverOpen = (event: ReactPointerEvent) => {
        if (event.pointerType !== 'mouse') {
            return;
        }

        window.clearTimeout(closeTimer.current);
        setOpen(true);
    };
    const hoverClose = (event: ReactPointerEvent) => {
        if (event.pointerType !== 'mouse') {
            return;
        }

        closeTimer.current = window.setTimeout(() => setOpen(false), 140);
    };

    return (
        <li
            ref={wrapRef}
            className="relative"
            onPointerEnter={hoverOpen}
            onPointerLeave={hoverClose}
            onBlur={(event) => {
                if (!wrapRef.current?.contains(event.relatedTarget as Node)) {
                    setOpen(false);
                }
            }}
        >
            <button
                ref={buttonRef}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpen((value) => !value)}
                className={cn(
                    'relative inline-flex min-h-11 items-center gap-1 px-3 text-[0.9375rem] transition-colors duration-200',
                    'after:absolute after:inset-x-3 after:bottom-1.5 after:h-[2px] after:origin-left after:bg-leaf after:transition-transform after:duration-300',
                    active
                        ? 'font-semibold text-forest after:scale-x-100'
                        : 'text-ink after:scale-x-0 hover:text-forest',
                )}
            >
                {item.label}
                <ChevronDown
                    aria-hidden="true"
                    className={cn(
                        'size-4 transition-transform duration-200',
                        open && 'rotate-180',
                    )}
                />
            </button>

            <div
                id={panelId}
                hidden={!open}
                className="absolute top-full left-0 z-50 pt-2"
            >
                <ul className="w-[18rem] rounded-lg border border-stone bg-white p-2 shadow-[0_8px_24px_-12px_rgba(18,62,44,0.25)]">
                    {item.children?.map((child) => {
                        const current = activeFull === child.href;

                        return (
                            <li key={child.href}>
                                <Link
                                    href={child.href}
                                    onClick={() => setOpen(false)}
                                    aria-current={current ? 'page' : undefined}
                                    className={cn(
                                        'flex flex-col gap-0.5 rounded-md px-3 py-2.5 no-underline transition-colors duration-150',
                                        current
                                            ? 'bg-mint'
                                            : 'hover:bg-pale focus-visible:bg-pale',
                                    )}
                                >
                                    <span className="text-[0.9375rem] font-semibold text-forest">
                                        {child.label}
                                    </span>
                                    {child.description && (
                                        <span className="mm-muted text-[0.8125rem] text-ink-muted">
                                            {child.description}
                                        </span>
                                    )}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </li>
    );
}

export function SiteNavbar({ easyRead, onToggleEasyRead }: NavbarProps) {
    const { path: active, full: activeFull } = useActiveUrl();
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
            if (window.innerWidth >= 1024) {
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

    const topLinkClass = (isActive: boolean) =>
        cn(
            'relative inline-flex min-h-11 items-center px-3 text-[0.9375rem] no-underline transition-colors duration-200',
            'after:absolute after:inset-x-3 after:bottom-1.5 after:h-[2px] after:origin-left after:bg-leaf after:transition-transform after:duration-300',
            isActive
                ? 'font-semibold text-forest after:scale-x-100'
                : 'text-ink after:scale-x-0 hover:text-forest hover:after:scale-x-100',
        );

    const mobileLinkClass = (isActive: boolean, nested = false) =>
        cn(
            'flex min-h-12 items-center no-underline',
            nested ? 'pl-10 text-[1rem]' : 'gap-4 text-[1.0625rem]',
            isActive
                ? 'font-semibold text-forest'
                : 'text-ink hover:text-forest',
        );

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
                    className="flex shrink-0 flex-col gap-0.5 no-underline"
                    aria-label={`${site.name}, ${site.village}, ke Beranda`}
                >
                    <Wordmark className="text-[1.125rem] leading-none" />
                    <span className="hidden text-[0.75rem] leading-none text-ink-muted sm:block">
                        Layanan informasi {site.village}
                    </span>
                </Link>

                <nav aria-label="Menu utama" className="hidden lg:block">
                    <ul className="flex items-center gap-1">
                        {navItems.map((item) => {
                            const isActive = isItemActive(item, active);

                            if (item.children) {
                                return (
                                    <NavDropdown
                                        key={item.href}
                                        item={item}
                                        active={isActive}
                                        activeFull={activeFull}
                                    />
                                );
                            }

                            return (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        aria-current={
                                            isActive ? 'page' : undefined
                                        }
                                        className={topLinkClass(isActive)}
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
                        className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-stone bg-white px-3 text-[0.8125rem] font-semibold text-ink transition-colors hover:border-forest lg:hidden"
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
                className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-t border-stone bg-cream lg:hidden"
            >
                <nav
                    aria-label="Menu seluler"
                    className="mx-auto max-w-[1280px] px-5 pt-2 pb-6 sm:px-8"
                >
                    <ul>
                        {navItems.map((item, index) => {
                            const isActive = isItemActive(item, active);
                            const number = (
                                <span className="w-6 font-display text-[0.8125rem] font-semibold text-moss tabular-nums">
                                    {String(index + 1).padStart(2, '0')}
                                </span>
                            );

                            if (item.children) {
                                return (
                                    <li
                                        key={item.href}
                                        className="border-b border-stone py-2"
                                    >
                                        <p
                                            className={cn(
                                                'flex min-h-11 items-center gap-4 text-[1.0625rem]',
                                                isActive
                                                    ? 'font-semibold text-forest'
                                                    : 'text-ink',
                                            )}
                                        >
                                            {number}
                                            {item.label}
                                        </p>
                                        <ul>
                                            {item.children.map((child) => {
                                                const current =
                                                    activeFull === child.href;

                                                return (
                                                    <li key={child.href}>
                                                        <Link
                                                            href={child.href}
                                                            onClick={() =>
                                                                setOpen(false)
                                                            }
                                                            aria-current={
                                                                current
                                                                    ? 'page'
                                                                    : undefined
                                                            }
                                                            className={mobileLinkClass(
                                                                current,
                                                                true,
                                                            )}
                                                        >
                                                            {child.label}
                                                        </Link>
                                                    </li>
                                                );
                                            })}
                                        </ul>
                                    </li>
                                );
                            }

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
                                            mobileLinkClass(isActive),
                                            'py-1',
                                        )}
                                    >
                                        {number}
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
