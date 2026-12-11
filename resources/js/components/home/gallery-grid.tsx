import * as DialogPrimitive from '@radix-ui/react-dialog';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';
import { galleryCategories, images } from '@/data/homepage';
import type { GalleryCategory, GalleryItem } from '@/data/homepage';
import { cn } from '@/lib/utils';
import { FotoCms, KreditFoto } from '@/components/potensi/foto';
import { src, srcSet } from './photo';
import { Container, Reveal } from './primitives';
import { ArusTengah, CoastOrnament } from './ornaments';

type Filter = 'Semua' | GalleryCategory;

const filters: Filter[] = ['Semua', ...galleryCategories];

function fotoDari(item: GalleryItem) {
    return { src: item.src, imageKey: item.image };
}

function altFoto(item: GalleryItem): string {
    return item.image ? images[item.image].alt : item.caption;
}

/** Galeri foto dengan penyaring kategori dan pembesar foto (lightbox). */
export function GalleryGrid() {
    const { galeri: gallery } = usePage<{ galeri: GalleryItem[] }>().props;
    const [filter, setFilter] = useState<Filter>('Semua');
    const [index, setIndex] = useState<number | null>(null);
    const triggerRef = useRef<HTMLElement | null>(null);

    const items = gallery.filter(
        (item) => filter === 'Semua' || item.category === filter,
    );
    // Dari tiga foto, foto pertama jadi foto pilihan yang besar.
    const unggulan = items.length >= 3 ? items[0] : null;
    const lainnya = unggulan ? items.slice(1) : items;
    const current = index === null ? null : items[index];
    const asset = current?.image ? images[current.image] : null;

    const step = (direction: 1 | -1) =>
        setIndex((value) =>
            value === null
                ? null
                : (value + direction + items.length) % items.length,
        );

    return (
        <section
            aria-label="Foto galeri"
            className="relative overflow-hidden pb-10 sm:pb-14"
        >
            <CoastOrnament shape={5} corner="top-left" anchor="middle" />
            <ArusTengah variant={1} posisi="bawah" />
            <Container className="relative">
                <div
                    role="group"
                    aria-label="Saring menurut kategori"
                    className="flex flex-wrap gap-2 border-b border-stone pb-6"
                >
                    {filters.map((name) => {
                        const selected = name === filter;

                        return (
                            <button
                                key={name}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => {
                                    setFilter(name);
                                    setIndex(null);
                                }}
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
                    Menampilkan {items.length} dari {gallery.length} foto
                </p>

                {items.length === 0 && (
                    <p className="mm-muted mt-6 text-[1.0625rem] text-ink-muted">
                        Belum ada foto di kategori ini.
                    </p>
                )}

                {items.length > 0 && (
                    <>
                        {unggulan && (
                            <Reveal
                                as="div"
                                className="group mt-8 grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-x-10"
                            >
                                <button
                                    type="button"
                                    onClick={(event) => {
                                        triggerRef.current =
                                            event.currentTarget;
                                        setIndex(0);
                                    }}
                                    aria-haspopup="dialog"
                                    aria-label={`Perbesar foto: ${unggulan.caption}`}
                                    className="block w-full text-left lg:col-span-8"
                                >
                                    <FotoCms
                                        foto={fotoDari(unggulan)}
                                        alt={altFoto(unggulan)}
                                        sizes="(min-width: 1024px) 66vw, 100vw"
                                        zoom
                                        showTag
                                        className="aspect-[4/3] rounded-lg sm:aspect-[3/2]"
                                    />
                                </button>
                                <div className="flex flex-col gap-3 lg:col-span-4 lg:pb-2">
                                    <span className="text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                                        Foto pilihan · {unggulan.category}
                                    </span>
                                    <p className="font-display text-[clamp(1.5rem,2.6vw,2rem)] leading-snug font-bold text-navy">
                                        {unggulan.caption}
                                    </p>
                                    <KreditFoto foto={fotoDari(unggulan)} />
                                </div>
                            </Reveal>
                        )}

                        {lainnya.length > 0 && (
                            <ul
                                className={cn(
                                    'gap-x-4 sm:gap-x-6',
                                    unggulan ? 'mt-12' : 'mt-8',
                                    lainnya.length === 1
                                        ? 'max-w-[34rem]'
                                        : 'columns-2 lg:columns-3',
                                )}
                            >
                                {lainnya.map((item, i) => {
                                    const rasio = Math.min(
                                        1.8,
                                        Math.max(
                                            0.8,
                                            item.image
                                                ? images[item.image].ratio
                                                : 4 / 3,
                                        ),
                                    );

                                    return (
                                        <Reveal
                                            as="li"
                                            key={item.id}
                                            className="group mb-6 break-inside-avoid sm:mb-8"
                                        >
                                            <button
                                                type="button"
                                                onClick={(event) => {
                                                    triggerRef.current =
                                                        event.currentTarget;
                                                    setIndex(
                                                        i + (unggulan ? 1 : 0),
                                                    );
                                                }}
                                                aria-haspopup="dialog"
                                                className="block w-full text-left"
                                            >
                                                <div
                                                    style={{
                                                        aspectRatio: rasio,
                                                    }}
                                                >
                                                    <FotoCms
                                                        foto={fotoDari(item)}
                                                        alt={altFoto(item)}
                                                        sizes="(min-width: 1024px) 30vw, 50vw"
                                                        zoom
                                                        showTag
                                                        className="h-full rounded-lg"
                                                    />
                                                </div>
                                                <span className="mt-2.5 block text-[0.9375rem] leading-snug font-semibold text-navy">
                                                    {item.caption}
                                                </span>
                                                <span className="mm-muted block text-[0.75rem] text-ink-muted">
                                                    {item.category}
                                                </span>
                                            </button>
                                            <KreditFoto
                                                foto={fotoDari(item)}
                                                className="mt-0.5"
                                            />
                                        </Reveal>
                                    );
                                })}
                            </ul>
                        )}
                    </>
                )}
            </Container>

            <DialogPrimitive.Root
                open={current !== null}
                onOpenChange={(open) => !open && setIndex(null)}
            >
                <DialogPrimitive.Portal>
                    <DialogPrimitive.Overlay
                        data-lenis-prevent
                        className="fixed inset-0 z-50 bg-ink/80 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
                    />
                    <DialogPrimitive.Content
                        data-lenis-prevent
                        onCloseAutoFocus={(event) => {
                            event.preventDefault();
                            triggerRef.current?.focus();
                        }}
                        onKeyDown={(event) => {
                            if (event.key === 'ArrowRight') step(1);
                            if (event.key === 'ArrowLeft') step(-1);
                        }}
                        className="mm-root mm-dialog fixed inset-x-0 bottom-0 z-50 max-h-[94dvh] overflow-y-auto rounded-t-2xl bg-cream data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-[min(62rem,calc(100%-3rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl"
                    >
                        {current && (
                            <figure>
                                {asset && current.image ? (
                                    <img
                                        src={src(
                                            current.image,
                                            asset.widths.length - 1,
                                        )}
                                        srcSet={srcSet(current.image)}
                                        sizes="(min-width: 640px) 62rem, 100vw"
                                        alt={asset.alt}
                                        className="max-h-[68dvh] w-full bg-stone object-contain"
                                    />
                                ) : (
                                    <img
                                        src={current.src ?? ''}
                                        alt={current.caption}
                                        className="max-h-[68dvh] w-full bg-stone object-contain"
                                    />
                                )}
                                <figcaption className="px-6 pt-5 pb-7 sm:px-8">
                                    <DialogPrimitive.Title className="font-display text-[1.375rem] font-bold text-navy">
                                        {current.caption}
                                    </DialogPrimitive.Title>
                                    <DialogPrimitive.Description className="sr-only">
                                        Foto {index! + 1} dari {items.length}
                                    </DialogPrimitive.Description>
                                    <p className="mm-muted mt-2 text-[0.875rem] text-ink-muted">
                                        {asset ? (
                                            <>
                                                {asset.illustrative
                                                    ? 'Foto ilustrasi, bukan dokumentasi Desa Marga Mulya. '
                                                    : 'Foto Desa Marga Mulya. '}
                                                <a
                                                    href={asset.credit.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="underline underline-offset-2 hover:text-navy"
                                                >
                                                    {asset.credit.title}
                                                    <span className="sr-only">
                                                        (membuka tab baru)
                                                    </span>
                                                </a>
                                                {', '}
                                                {asset.credit.author.startsWith(
                                                    'Penulis',
                                                )
                                                    ? null
                                                    : `${asset.credit.author}, `}
                                                {asset.credit.license},{' '}
                                                {asset.credit.source}
                                            </>
                                        ) : (
                                            'Foto Desa Marga Mulya.'
                                        )}
                                    </p>
                                </figcaption>
                            </figure>
                        )}

                        {items.length > 1 && (
                            <div className="pointer-events-none absolute inset-x-3 top-[30dvh] flex justify-between">
                                <button
                                    type="button"
                                    onClick={() => step(-1)}
                                    aria-label="Foto sebelumnya"
                                    className="pointer-events-auto inline-flex size-12 items-center justify-center rounded-full bg-cream/95 text-ink shadow-sm transition-colors hover:bg-white"
                                >
                                    <ChevronLeft
                                        className="size-6"
                                        aria-hidden="true"
                                    />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => step(1)}
                                    aria-label="Foto berikutnya"
                                    className="pointer-events-auto inline-flex size-12 items-center justify-center rounded-full bg-cream/95 text-ink shadow-sm transition-colors hover:bg-white"
                                >
                                    <ChevronRight
                                        className="size-6"
                                        aria-hidden="true"
                                    />
                                </button>
                            </div>
                        )}

                        <DialogPrimitive.Close
                            className="absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-full bg-cream text-ink transition-colors hover:bg-stone"
                            aria-label="Tutup"
                        >
                            <X className="size-5" aria-hidden="true" />
                        </DialogPrimitive.Close>
                    </DialogPrimitive.Content>
                </DialogPrimitive.Portal>
            </DialogPrimitive.Root>
        </section>
    );
}
