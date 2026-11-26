import { usePage } from '@inertiajs/react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { useRef, useState } from 'react';
import { images, newsIntro } from '@/data/homepage';
import type { NewsItem } from '@/data/homepage';
import { cn } from '@/lib/utils';
import { Photo, PhotoCredit } from './photo';
import {
    AppLink,
    Container,
    Reveal,
    SectionHeading,
    textLinkClass,
} from './primitives';

export function Meta({
    item,
    className,
}: {
    item: NewsItem;
    className?: string;
}) {
    return (
        <p
            className={cn(
                'text-[0.875rem] font-semibold text-steel',
                className,
            )}
        >
            <time>{item.date}</time>
        </p>
    );
}

/** Judul berita sekaligus tombol pembuka dialog. */
function TitleButton({
    item,
    onOpen,
    className,
}: {
    item: NewsItem;
    onOpen: (item: NewsItem) => void;
    className?: string;
}) {
    return (
        <h3 className={className}>
            <button
                type="button"
                onClick={() => onOpen(item)}
                aria-haspopup="dialog"
                className="text-left decoration-[1.5px] underline-offset-[6px] transition-colors hover:text-steel hover:underline"
            >
                {item.title}
            </button>
        </h3>
    );
}

export function NewsDialog({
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
                <DialogPrimitive.Overlay
                    data-lenis-prevent
                    className="fixed inset-0 z-50 bg-ink/60 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
                />
                <DialogPrimitive.Content
                    data-lenis-prevent
                    onCloseAutoFocus={(event) => {
                        event.preventDefault();
                        returnFocus();
                    }}
                    className="mm-root mm-dialog fixed inset-x-0 bottom-0 z-50 max-h-[92dvh] overflow-y-auto rounded-t-2xl bg-cream data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-4 sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-[min(44rem,calc(100%-3rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl"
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
                                <DialogPrimitive.Title className="mt-3 font-display text-[clamp(1.5rem,3.4vw,2rem)] leading-[1.15] font-bold tracking-[-0.01em] text-navy">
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
    const { berita: news } = usePage().props;
    const [lead, ...others] = news;
    const [openItem, setOpenItem] = useState<NewsItem | null>(null);
    const triggerRef = useRef<HTMLElement | null>(null);

    const open = (item: NewsItem) => {
        triggerRef.current = document.activeElement as HTMLElement | null;
        setOpenItem(item);
    };

    if (!lead) {
        return null;
    }

    return (
        <section
            id="kegiatan"
            aria-labelledby="kegiatan-title"
            className="py-16 sm:py-20 lg:py-24"
        >
            <Container>
                <Reveal>
                    <SectionHeading
                        id="kegiatan-title"
                        eyebrow={newsIntro.eyebrow}
                        title={newsIntro.title}
                    />
                </Reveal>

                <div className="mt-14 grid gap-14 lg:mt-16 lg:grid-cols-12 lg:gap-x-6">
                    <Reveal as="article" className="group lg:col-span-7">
                        <Photo
                            image={lead.image}
                            sizes="(min-width: 1024px) 56vw, 100vw"
                            zoom
                            className="aspect-[4/3] rounded-lg sm:aspect-[16/10]"
                        />
                        <PhotoCredit image={lead.image} className="mt-3" />
                        <Meta item={lead} className="mt-6" />
                        <TitleButton
                            item={lead}
                            onOpen={open}
                            className="mt-2 font-display text-[clamp(1.625rem,3vw,2rem)] leading-[1.2] font-bold text-navy"
                        />
                        <p className="mm-muted mt-3 max-w-[36rem] text-[1.0625rem] leading-[1.65] text-ink-muted">
                            {lead.excerpt}
                        </p>
                        <p className="mm-muted mt-3 text-[0.8125rem] text-ink-muted">
                            Sumber: {lead.source}
                        </p>
                    </Reveal>

                    <ol className="flex flex-col lg:col-span-4 lg:col-start-9">
                        {others.map((item, index) => (
                            <Reveal
                                as="li"
                                key={item.id}
                                delay={(index + 1) * 100}
                                className="border-t border-stone py-8 first:pt-8 lg:first:border-t lg:first:pt-8"
                            >
                                <article>
                                    <Meta item={item} />
                                    <TitleButton
                                        item={item}
                                        onOpen={open}
                                        className="mt-2 font-display text-[1.375rem] leading-snug font-bold text-navy"
                                    />
                                    <p className="mm-muted mt-2.5 text-[1rem] leading-relaxed text-ink-muted">
                                        {item.excerpt}
                                    </p>
                                    <p className="mm-muted mt-2.5 text-[0.8125rem] text-ink-muted">
                                        Sumber: {item.source}
                                    </p>
                                </article>
                            </Reveal>
                        ))}
                    </ol>
                </div>

                <Reveal className="mt-14">
                    <AppLink
                        href={newsIntro.link.href}
                        className={textLinkClass()}
                    >
                        {newsIntro.link.label} →
                    </AppLink>
                </Reveal>
            </Container>

            <NewsDialog
                item={openItem}
                onClose={() => setOpenItem(null)}
                returnFocus={() => triggerRef.current?.focus()}
            />
        </section>
    );
}
