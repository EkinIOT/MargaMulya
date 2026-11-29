import { router, usePage } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { searchSite } from '@/data/search-index';
import { cn } from '@/lib/utils';
import { AppLink } from './primitives';

const popular = [
    { label: 'Pengumuman', href: '/informasi-desa?tab=pengumuman' },
    { label: 'Agenda desa', href: '/informasi-desa?tab=agenda' },
    { label: 'Jejak Hijau', href: '/#jejak-hijau' },
    { label: 'Peta wisata', href: '/wisata#peta' },
    { label: 'Info Pesisir', href: '/info-pesisir' },
    { label: 'UMKM Desa', href: '/umkm' },
    { label: 'Wisata Desa', href: '/wisata' },
    { label: 'Kirim aspirasi', href: '/kontak' },
];

/**
 * Kotak pencarian situs dengan saran hasil, plus tautan yang sering dicari.
 * `inline`: daftar hasil ikut mengalir di bawah kotak (dipakai di jendela Cari header).
 */
export function SiteSearch({
    tone = 'light',
    inputId = 'cari-desa',
    inline = false,
    autoFocus = false,
}: {
    tone?: 'light' | 'dark';
    inputId?: string;
    inline?: boolean;
    autoFocus?: boolean;
}) {
    const dark = tone === 'dark';
    const { pengumuman, berita, agenda } = usePage().props;
    const [query, setQuery] = useState('');
    const [active, setActive] = useState(-1);
    const listId = useId();
    const results = searchSite(query, { pengumuman, berita, agenda });
    const open = query.trim().length > 1;

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const target = results[active] ?? results[0];

        if (target) {
            router.visit(target.href);
        }
    };

    return (
        <div className="flex flex-col gap-4">
            <form
                role="search"
                onSubmit={submit}
                className={cn('relative', !inline && 'max-w-[38rem]')}
            >
                <label htmlFor={inputId} className="sr-only">
                    Cari informasi desa
                </label>
                <div
                    className={cn(
                        'flex overflow-hidden rounded-lg border-[1.5px] bg-white focus-within:ring-2 focus-within:ring-sand',
                        dark ? 'border-white' : 'border-navy',
                    )}
                >
                    <input
                        id={inputId}
                        autoFocus={autoFocus}
                        type="search"
                        value={query}
                        onChange={(event) => {
                            setQuery(event.target.value);
                            setActive(-1);
                        }}
                        onKeyDown={(event) => {
                            if (!open || results.length === 0) {
                                return;
                            }

                            if (event.key === 'ArrowDown') {
                                event.preventDefault();
                                setActive(
                                    (value) => (value + 1) % results.length,
                                );
                            }

                            if (event.key === 'ArrowUp') {
                                event.preventDefault();
                                setActive((value) =>
                                    value <= 0 ? results.length - 1 : value - 1,
                                );
                            }
                        }}
                        placeholder="Contoh: mangrove, agenda, aspirasi"
                        autoComplete="off"
                        role="combobox"
                        aria-expanded={open}
                        aria-controls={listId}
                        aria-autocomplete="list"
                        className="min-h-14 flex-1 px-5 text-[1.0625rem] text-ink outline-none placeholder:text-ink-muted"
                    />
                    <button
                        type="submit"
                        className="inline-flex min-h-14 items-center gap-2 bg-terra px-5 font-semibold text-white transition-colors hover:bg-terra-deep sm:px-6"
                    >
                        <Search className="size-5" aria-hidden="true" />
                        <span className="hidden sm:inline">Cari</span>
                        <span className="sr-only sm:hidden">Cari</span>
                    </button>
                </div>

                {open && (
                    <ul
                        id={listId}
                        role="listbox"
                        className={cn(
                            'mt-2 overflow-hidden rounded-lg border border-stone bg-white text-ink',
                            inline
                                ? 'relative'
                                : 'absolute inset-x-0 top-full z-20 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.35)]',
                        )}
                    >
                        {results.length === 0 && (
                            <li className="px-5 py-4 text-[0.9375rem] text-ink-muted">
                                Tidak ada hasil. Coba kata lain atau kirim
                                pertanyaan lewat Kontak.
                            </li>
                        )}
                        {results.map((entry, index) => (
                            <li
                                key={`${entry.type}-${entry.title}`}
                                role="option"
                                aria-selected={index === active}
                            >
                                <AppLink
                                    href={entry.href}
                                    className={cn(
                                        'flex items-center justify-between gap-4 px-5 py-3 no-underline',
                                        index === active
                                            ? 'bg-tint'
                                            : 'hover:bg-wash',
                                    )}
                                >
                                    <span className="font-medium text-navy">
                                        {entry.title}
                                    </span>
                                    <span className="shrink-0 text-[0.8125rem] text-ink-muted">
                                        {entry.type}
                                    </span>
                                </AppLink>
                            </li>
                        ))}
                    </ul>
                )}
            </form>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[0.9375rem]">
                <span
                    className={
                        dark ? 'text-white/85' : 'mm-muted text-ink-muted'
                    }
                >
                    Sering dicari:
                </span>
                {popular.map((link) => (
                    <AppLink
                        key={link.href}
                        href={link.href}
                        className={cn(
                            'inline-flex min-h-9 items-center rounded-md border px-3 no-underline transition-colors',
                            dark
                                ? 'border-white/60 text-white hover:border-white hover:bg-white hover:text-navy'
                                : 'border-stone bg-white text-navy hover:border-navy',
                        )}
                    >
                        {link.label}
                    </AppLink>
                ))}
            </div>
        </div>
    );
}
