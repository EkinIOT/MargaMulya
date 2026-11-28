import { usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { useRef, useState } from 'react';
import type { NewsItem } from '@/data/homepage';
import { cn } from '@/lib/utils';
import { Meta, NewsDialog } from './latest-news';
import { Photo, PhotoCredit } from './photo';
import { Container, Reveal } from './primitives';

/** Arsip berita: saring per kategori, ketuk judul untuk membaca. */
export function NewsArchive() {
    const { berita: news } = usePage().props;
    const categories = [
        'Semua',
        ...Array.from(new Set(news.map((n) => n.category))),
    ];
    const [category, setCategory] = useState('Semua');
    const [openItem, setOpenItem] = useState<NewsItem | null>(null);
    const triggerRef = useRef<HTMLElement | null>(null);

    const visible = news.filter(
        (item) => category === 'Semua' || item.category === category,
    );

    const [utama, ...sisa] = visible;

    const open = (item: NewsItem) => {
        triggerRef.current = document.activeElement as HTMLElement | null;
        setOpenItem(item);
    };

    return (
        <section aria-label="Daftar berita" className="pb-16 sm:pb-20">
            <Container>
                <div
                    role="group"
                    aria-label="Saring menurut kategori"
                    className="flex flex-wrap gap-2 border-b border-stone pb-6"
                >
                    {categories.map((name) => {
                        const selected = name === category;

                        return (
                            <button
                                key={name}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => setCategory(name)}
                                className={cn(
                                    'min-h-11 rounded-full border-[1.5px] px-4 text-[0.9375rem] transition-colors duration-200',
                                    selected
                                        ? 'border-navy bg-navy font-semibold text-white'
                                        : 'border-stone font-medium text-ink hover:border-navy',
                                )}
                            >
                                {name}
                            </button>
                        );
                    })}
                </div>

                <p
                    role="status"
                    className="mm-muted mt-4 text-[0.875rem] text-ink-muted"
                >
                    Menampilkan {visible.length} dari {news.length} kabar
                </p>

                {visible.length > 0 && (
                    <>
                        <Reveal
                            as="div"
                            className="group mt-8 grid gap-6 border-b border-stone pb-12 lg:grid-cols-12 lg:items-center lg:gap-x-10"
                        >
                            <figure
                                className={cn(
                                    'lg:col-span-7',
                                    sisa.length === 0 && 'lg:col-span-7',
                                )}
                            >
                                <Photo
                                    image={utama.image}
                                    sizes="(min-width: 1024px) 58vw, 100vw"
                                    zoom
                                    className="aspect-[3/2] rounded-lg"
                                />
                                <figcaption>
                                    <PhotoCredit
                                        image={utama.image}
                                        className="mt-2"
                                    />
                                </figcaption>
                            </figure>
                            <article className="lg:col-span-5">
                                <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                    <span className="rounded-[4px] bg-navy px-2 py-1 text-[0.75rem] font-semibold text-white">
                                        Berita utama
                                    </span>
                                    <Meta item={utama} />
                                    <span className="rounded-[4px] bg-tint px-2 py-1 text-[0.75rem] font-semibold text-navy">
                                        {utama.category}
                                    </span>
                                </p>
                                <h2 className="mt-4 font-display text-[clamp(1.75rem,3.2vw,2.5rem)] leading-[1.12] font-bold tracking-[-0.01em] text-balance text-navy">
                                    <button
                                        type="button"
                                        onClick={() => open(utama)}
                                        aria-haspopup="dialog"
                                        className="text-left decoration-[1.5px] underline-offset-[6px] transition-colors hover:text-steel hover:underline"
                                    >
                                        {utama.title}
                                    </button>
                                </h2>
                                <p className="mm-muted mt-4 text-[1.0625rem] leading-[1.7] text-ink-muted">
                                    {utama.excerpt}
                                </p>
                                <p className="mm-muted mt-4 text-[0.8125rem] text-ink-muted">
                                    Sumber: {utama.source}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => open(utama)}
                                    aria-haspopup="dialog"
                                    className="mt-5 inline-flex min-h-11 items-center gap-2 text-[1rem] font-semibold text-navy underline decoration-[1.5px] underline-offset-4"
                                >
                                    Baca selengkapnya
                                    <ArrowRight
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </button>
                            </article>
                        </Reveal>

                        {sisa.length > 0 && (
                            <div className="mt-10">
                                <h2 className="mb-6 text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                                    Kabar lainnya
                                </h2>
                                <ol
                                    className={cn(
                                        'grid gap-x-8 gap-y-10',
                                        sisa.length === 1
                                            ? 'max-w-[44rem]'
                                            : sisa.length === 2
                                              ? 'md:grid-cols-2'
                                              : 'md:grid-cols-2 lg:grid-cols-3',
                                    )}
                                >
                                    {sisa.map((item) => (
                                        <Reveal
                                            as="li"
                                            key={item.id}
                                            className="group flex flex-col gap-4"
                                        >
                                            <figure>
                                                <Photo
                                                    image={item.image}
                                                    sizes="(min-width: 1024px) 30vw, (min-width: 768px) 46vw, 100vw"
                                                    zoom
                                                    className="aspect-[3/2] rounded-lg"
                                                />
                                                <figcaption>
                                                    <PhotoCredit
                                                        image={item.image}
                                                        className="mt-2"
                                                    />
                                                </figcaption>
                                            </figure>
                                            <article className="flex flex-col gap-2">
                                                <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                                    <Meta item={item} />
                                                    <span className="rounded-[4px] bg-tint px-2 py-1 text-[0.75rem] font-semibold text-navy">
                                                        {item.category}
                                                    </span>
                                                </p>
                                                <h3 className="font-display text-[1.25rem] leading-snug font-bold text-navy">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            open(item)
                                                        }
                                                        aria-haspopup="dialog"
                                                        className="text-left decoration-[1.5px] underline-offset-[6px] transition-colors hover:text-steel hover:underline"
                                                    >
                                                        {item.title}
                                                    </button>
                                                </h3>
                                                <p className="mm-muted line-clamp-3 text-[1rem] leading-[1.6] text-ink-muted">
                                                    {item.excerpt}
                                                </p>
                                                <p className="mm-muted text-[0.8125rem] text-ink-muted">
                                                    Sumber: {item.source}
                                                </p>
                                            </article>
                                        </Reveal>
                                    ))}
                                </ol>
                            </div>
                        )}
                    </>
                )}
            </Container>

            <NewsDialog
                item={openItem}
                onClose={() => setOpenItem(null)}
                returnFocus={() => triggerRef.current?.focus()}
            />
        </section>
    );
}
