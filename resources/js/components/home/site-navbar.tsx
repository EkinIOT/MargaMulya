import { Link, usePage } from '@inertiajs/react';
import { ChevronDown, Menu, X } from 'lucide-react';
import {
    motion,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
} from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { navCta, navItems, site } from '@/data/homepage';
import type { NavItem } from '@/data/homepage';
import { cn } from '@/lib/utils';
import { HeaderSearch } from './header-search';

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
        (item.children ?? []).some((child) => child.href.split('#')[0] === path)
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
                tone === 'dark' ? 'text-navy' : 'text-white',
                className,
            )}
        >
            <img
                src={
                    tone === 'dark'
                        ? '/images/logo/marga-mulya.svg'
                        : '/images/logo/marga-mulya-putih.svg'
                }
                alt=""
                width={760}
                height={486}
                className="h-[1.6em] w-auto shrink-0"
            />
            Marga Mulya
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
            className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-terra"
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
    // Klik pertama setelah menu dibuka lewat kursor tidak boleh langsung menutupnya.
    const openedByHover = useRef(false);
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

        if (!open) {
            openedByHover.current = true;
        }

        setOpen(true);
    };
    const hoverClose = (event: ReactPointerEvent) => {
        if (event.pointerType !== 'mouse') {
            return;
        }

        closeTimer.current = window.setTimeout(() => {
            openedByHover.current = false;
            setOpen(false);
        }, 140);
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
                onClick={() => {
                    if (openedByHover.current) {
                        openedByHover.current = false;

                        return;
                    }

                    setOpen((value) => !value);
                }}
                className={cn(
                    'relative inline-flex min-h-11 items-center gap-1 px-3 text-[0.9375rem] transition-colors duration-200',
                    'after:absolute after:inset-x-3 after:bottom-1.5 after:h-[2px] after:origin-left after:bg-sky after:transition-transform after:duration-300',
                    active
                        ? 'font-semibold text-navy after:scale-x-100'
                        : 'text-ink after:scale-x-0 hover:text-navy',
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
                <ul className="w-[18rem] rounded-lg border border-stone bg-white p-2 shadow-[0_8px_24px_-12px_rgba(25,59,80,0.25)]">
                    {item.children?.map((child) => {
                        const current = activeFull === child.href;

                        return (
                            <li key={child.href}>
                                <Link
                                    href={child.href}
                                    prefetch
                                    onClick={() => setOpen(false)}
                                    aria-current={current ? 'page' : undefined}
                                    className={cn(
                                        'flex flex-col gap-0.5 rounded-md px-3 py-2.5 no-underline transition-colors duration-150',
                                        current
                                            ? 'bg-tint'
                                            : 'hover:bg-wash focus-visible:bg-wash',
                                    )}
                                >
                                    <span className="text-[0.9375rem] font-semibold text-navy">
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

export function SiteNavbar() {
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
            'after:absolute after:inset-x-3 after:bottom-1.5 after:h-[2px] after:origin-left after:bg-sky after:transition-transform after:duration-300',
            isActive
                ? 'font-semibold text-navy after:scale-x-100'
                : 'text-ink after:scale-x-0 hover:text-navy hover:after:scale-x-100',
        );

    const mobileLinkClass = (isActive: boolean, nested = false) =>
        cn(
            'flex min-h-12 items-center no-underline',
            nested ? 'pl-10 text-[1rem]' : 'gap-4 text-[1.0625rem]',
            isActive ? 'font-semibold text-navy' : 'text-ink hover:text-navy',
        );

    const brand = (
        <Link
            href="/"
            className="flex shrink-0 flex-col gap-0.5 no-underline"
            aria-label={`${site.village}, ke Beranda`}
        >
            <Wordmark className="text-[1.125rem] leading-none lg:text-[1.375rem]" />
            <span className="hidden text-[0.75rem] leading-none text-ink-muted sm:block lg:text-[0.8125rem]">
                Kec. Mauk, Kab. Tangerang
            </span>
        </Link>
    );

    const mobileNumber = (index: number) => (
        <span className="w-6 font-display text-[0.8125rem] font-semibold text-steel tabular-nums">
            {String(index + 1).padStart(2, '0')}
        </span>
    );

    return (
        <>
            <a
                href="#konten"
                className="sr-only rounded-md bg-navy px-4 py-3 font-semibold text-white focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50"
            >
                Lewati ke konten utama
            </a>

            {/* Desktop baris 1: identitas desa, Cari, dan tombol Kontak. Ikut tergulir. */}
            <div className="hidden bg-cream lg:block">
                <div className="mx-auto flex h-[4.75rem] max-w-[1280px] items-center justify-between gap-6 px-8">
                    {brand}
                    <div className="flex items-center gap-3">
                        <HeaderSearch />
                        <Link
                            href={navCta.href}
                            prefetch
                            aria-current={
                                active === navCta.href ? 'page' : undefined
                            }
                            className="inline-flex min-h-11 items-center rounded-lg bg-terra px-5 text-[0.875rem] font-semibold text-white no-underline transition-colors hover:bg-terra-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-terra"
                        >
                            {navCta.label}
                        </Link>
                    </div>
                </div>
            </div>

            <header
                className={cn(
                    'sticky top-0 z-40 bg-cream transition-[border-color,box-shadow] duration-300 lg:border-t lg:border-t-stone',
                    scrolled || open
                        ? 'border-b border-stone'
                        : 'border-b border-transparent',
                )}
            >
                {/* Desktop baris 2: menu utama selebar halaman. Menempel saat digulir. */}
                <nav
                    aria-label="Menu utama"
                    className="mx-auto hidden max-w-[1280px] px-5 lg:block"
                >
                    <ul className="flex min-h-[3.25rem] items-center gap-2">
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
                                        prefetch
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

                {/* Ponsel dan tablet: satu baris berisi identitas, Cari, dan Menu. */}
                <div className="mx-auto flex h-[4.5rem] max-w-[1280px] items-center justify-between gap-4 px-5 sm:px-8 lg:hidden">
                    {brand}
                    <div className="flex shrink-0 items-center gap-2">
                        <HeaderSearch compact />
                        <button
                            ref={toggleRef}
                            type="button"
                            onClick={() => setOpen((value) => !value)}
                            aria-expanded={open}
                            aria-controls="menu-seluler"
                            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-stone bg-white px-3 text-[0.8125rem] font-semibold text-ink transition-colors hover:border-navy"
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
                        className="mx-auto max-w-[1280px] px-5 pt-2 pb-28 sm:px-8"
                    >
                        <ul>
                            {navItems.map((item, index) => {
                                const isActive = isItemActive(item, active);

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
                                                        ? 'font-semibold text-navy'
                                                        : 'text-ink',
                                                )}
                                            >
                                                {mobileNumber(index)}
                                                {item.label}
                                            </p>
                                            <ul>
                                                {item.children.map((child) => {
                                                    const current =
                                                        activeFull ===
                                                        child.href;

                                                    return (
                                                        <li key={child.href}>
                                                            <Link
                                                                href={
                                                                    child.href
                                                                }
                                                                prefetch
                                                                onClick={() =>
                                                                    setOpen(
                                                                        false,
                                                                    )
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
                                            prefetch
                                            onClick={() => setOpen(false)}
                                            aria-current={
                                                isActive ? 'page' : undefined
                                            }
                                            className={cn(
                                                mobileLinkClass(isActive),
                                                'py-1',
                                            )}
                                        >
                                            {mobileNumber(index)}
                                            {item.label}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                        <Link
                            href={navCta.href}
                            prefetch
                            onClick={() => setOpen(false)}
                            className="mt-5 flex min-h-12 items-center justify-center rounded-lg bg-terra px-5 text-[1rem] font-semibold text-white no-underline"
                        >
                            {navCta.label}
                        </Link>
                    </nav>
                </div>
            </header>
        </>
    );
}
