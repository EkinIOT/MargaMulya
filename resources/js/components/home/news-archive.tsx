import { usePage } from '@inertiajs/react';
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
                                    'min-h-11 rounded-lg border-[1.5px] px-4 text-[0.9375rem] transition-colors duration-200',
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

                <ol className="mt-4 flex flex-col">
                    {visible.map((item) => (
                        <Reveal
                            as="li"
                            key={item.id}
                            className="group grid gap-6 border-b border-stone py-10 md:grid-cols-12 md:items-center md:gap-x-8"
                        >
                            <div className="md:col-span-4">
                                <Photo
                                    image={item.image}
                                    sizes="(min-width: 768px) 30vw, 100vw"
                                    zoom
                                    className="aspect-[16/10] rounded-lg"
                                />
                                <PhotoCredit
                                    image={item.image}
                                    className="mt-2"
                                />
                            </div>
                            <article className="md:col-span-8">
                                <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                    <Meta item={item} />
                                    <span className="rounded-[4px] bg-tint px-2 py-1 text-[0.75rem] font-semibold text-navy">
                                        {item.category}
                                    </span>
                                </p>
                                <h2 className="mt-2 font-display text-[clamp(1.375rem,2.6vw,1.75rem)] leading-snug font-bold text-navy">
                                    <button
                                        type="button"
                                        onClick={() => open(item)}
                                        aria-haspopup="dialog"
                                        className="text-left decoration-[1.5px] underline-offset-[6px] transition-colors hover:text-steel hover:underline"
                                    >
                                        {item.title}
                                    </button>
                                </h2>
                                <p className="mm-muted mt-3 max-w-[40rem] text-[1.0625rem] leading-[1.65] text-ink-muted">
                                    {item.excerpt}
                                </p>
                                <p className="mm-muted mt-3 text-[0.8125rem] text-ink-muted">
                                    Sumber: {item.source}
                                </p>
                            </article>
                        </Reveal>
                    ))}
                </ol>
            </Container>

            <NewsDialog
                item={openItem}
                onClose={() => setOpenItem(null)}
                returnFocus={() => triggerRef.current?.focus()}
            />
        </section>
    );
}
