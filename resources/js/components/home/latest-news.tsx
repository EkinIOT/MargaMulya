import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ArrowUpRight, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { images, news, newsIntro } from '@/data/homepage';
import type { NewsItem } from '@/data/homepage';
import { cn } from '@/lib/utils';
import { Photo } from './photo';
import { Container, Eyebrow, Reveal } from './primitives';

function Meta({ item, className }: { item: NewsItem; className?: string }) {
    return (
        <p
            className={cn(
                'flex flex-wrap items-center gap-x-2 text-[0.8125rem]',
                className,
            )}
        >
            <span className="font-semibold text-terra-deep">
                {item.category}
            </span>
            <span aria-hidden="true" className="text-ink-muted">
                ·
            </span>
            <time className="mm-muted text-ink-muted">{item.date}</time>
        </p>
    );
}

function ReadMore({
    item,
    onOpen,
    className,
}: {
    item: NewsItem;
    onOpen: (item: NewsItem) => void;
    className?: string;
}) {
    return (
        <button
            type="button"
            onClick={() => onOpen(item)}
            aria-haspopup="dialog"
            className={cn(
                'inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem] font-semibold text-forest underline decoration-terra decoration-2 underline-offset-[6px] transition-colors hover:text-teal',
                className,
            )}
        >
            Baca selengkapnya
            <span className="sr-only">: {item.title}</span>
            <ArrowUpRight
                className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
            />
        </button>
    );
}

function NewsDialog({
    item,
    onClose,
    returnFocus,
}: {
    item: NewsItem | null;
    onClose: () => void;
    returnFocus: () => void;
}) {
    const credit = item ? images[item.image].credit : null;

    return (
        <DialogPrimitive.Root
            open={item !== null}
            onOpenChange={(open) => !open && onClose()}
        >
            <DialogPrimitive.Portal>
                <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ink/60 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
                <DialogPrimitive.Content
                    onCloseAutoFocus={(event) => {
                        event.preventDefault();
                        returnFocus();
                    }}
                    className="mm-root fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-y-auto rounded-t-2xl bg-cream data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-4 sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-[min(44rem,calc(100%-3rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl"
                >
                    {item && credit && (
                        <article>
                            <Photo
                                image={item.image}
                                sizes="(min-width: 640px) 44rem, 100vw"
                                className="aspect-[16/8]"
                            />
                            <div className="px-6 pt-6 pb-8 sm:px-10 sm:pt-8 sm:pb-10">
                                <Meta item={item} />
                                <DialogPrimitive.Title className="mt-3 font-display text-[clamp(1.5rem,3.4vw,2rem)] leading-[1.15] font-bold tracking-[-0.025em] text-forest">
                                    {item.title}
                                </DialogPrimitive.Title>
                                <DialogPrimitive.Description className="sr-only">
                                    {item.excerpt}
                                </DialogPrimitive.Description>
                                <div className="mt-5 flex flex-col gap-4 text-[1rem] leading-relaxed text-ink">
                                    {item.body.map((paragraph) => (
                                        <p key={paragraph}>{paragraph}</p>
                                    ))}
                                </div>
                                <dl className="mt-8 grid gap-1 border-t border-stone pt-4 text-[0.8125rem]">
                                    <div className="flex flex-wrap gap-x-2">
                                        <dt className="font-semibold text-ink">
                                            Sumber informasi:
                                        </dt>
                                        <dd className="mm-muted text-ink-muted">
                                            {item.source}
                                        </dd>
                                    </div>
                                    <div className="flex flex-wrap gap-x-2">
                                        <dt className="font-semibold text-ink">
                                            Foto ilustrasi:
                                        </dt>
                                        <dd className="mm-muted text-ink-muted">
                                            {credit.title}, {credit.author},{' '}
                                            {credit.license}
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                            <DialogPrimitive.Close
                                className="absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-full bg-cream text-ink transition-colors hover:bg-stone"
                                aria-label="Tutup"
                            >
                                <X className="size-5" aria-hidden="true" />
                            </DialogPrimitive.Close>
                        </article>
                    )}
                </DialogPrimitive.Content>
            </DialogPrimitive.Portal>
        </DialogPrimitive.Root>
    );
}

export function LatestNews() {
    const [lead, ...others] = news;
    const [openItem, setOpenItem] = useState<NewsItem | null>(null);
    const triggerRef = useRef<HTMLElement | null>(null);

    const open = (item: NewsItem) => {
        triggerRef.current = document.activeElement as HTMLElement | null;
        setOpenItem(item);
    };

    return (
        <section
            id="kegiatan"
            aria-labelledby="kegiatan-title"
            className="pt-24 sm:pt-36"
        >
            <Container>
                <Reveal className="flex flex-wrap items-end justify-between gap-6 border-b-2 border-forest pb-6">
                    <div>
                        <Eyebrow>{newsIntro.eyebrow}</Eyebrow>
                        <h2
                            id="kegiatan-title"
                            className="mt-5 font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1.03] font-bold tracking-[-0.035em] text-forest"
                        >
                            {newsIntro.title}
                        </h2>
                    </div>
                    <p className="mm-muted max-w-[26rem] text-[0.9375rem] leading-relaxed text-ink-muted">
                        {newsIntro.description}
                    </p>
                </Reveal>

                <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-10">
                    <Reveal as="article" className="group lg:col-span-7">
                        <Photo
                            image={lead.image}
                            sizes="(min-width: 1024px) 56vw, 100vw"
                            zoom
                            className="aspect-[4/3] rounded-sm sm:aspect-[16/10]"
                        />
                        <Meta item={lead} className="mt-6" />
                        <h3 className="mt-3 font-display text-[clamp(1.75rem,3.4vw,2.625rem)] leading-[1.08] font-bold tracking-[-0.03em] text-forest">
                            {lead.title}
                        </h3>
                        <p className="mm-muted mt-4 max-w-[36rem] text-[1.0625rem] leading-relaxed text-ink-muted">
                            {lead.excerpt}
                        </p>
                        <ReadMore item={lead} onOpen={open} className="mt-4" />
                    </Reveal>

                    <ol className="flex flex-col lg:col-span-5">
                        {others.map((item, index) => (
                            <Reveal
                                as="li"
                                key={item.id}
                                delay={(index + 1) * 100}
                                className={cn(
                                    'group grid grid-cols-[1fr_7rem] gap-5 py-7 sm:grid-cols-[1fr_9rem]',
                                    index === 0
                                        ? 'pt-0'
                                        : 'border-t border-stone',
                                )}
                            >
                                <article className="contents">
                                    <div className="flex min-w-0 flex-col">
                                        <Meta item={item} />
                                        <h3 className="mt-2 font-display text-[1.1875rem] leading-snug font-bold tracking-[-0.015em] text-forest sm:text-[1.3125rem]">
                                            {item.title}
                                        </h3>
                                        <p className="mm-muted mt-2 line-clamp-2 text-[0.9375rem] leading-relaxed text-ink-muted">
                                            {item.excerpt}
                                        </p>
                                        <ReadMore
                                            item={item}
                                            onOpen={open}
                                            className="mt-1 self-start"
                                        />
                                    </div>
                                    <Photo
                                        image={item.image}
                                        sizes="9rem"
                                        zoom
                                        showTag={false}
                                        className="aspect-square self-start rounded-sm"
                                    />
                                </article>
                            </Reveal>
                        ))}
                    </ol>
                </div>
            </Container>

            <NewsDialog
                item={openItem}
                onClose={() => setOpenItem(null)}
                returnFocus={() => triggerRef.current?.focus()}
            />
        </section>
    );
}
