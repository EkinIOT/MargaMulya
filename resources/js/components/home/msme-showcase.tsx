import { BadgeCheck, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import {
    msmeIntro,
    PLACEHOLDER_WHATSAPP,
    productCategories,
    products,
} from '@/data/homepage';
import type { Product } from '@/data/homepage';
import { cn } from '@/lib/utils';
import { Photo } from './photo';
import {
    buttonClass,
    Container,
    Eyebrow,
    formatRupiah,
    Reveal,
    SampleBadge,
} from './primitives';

function whatsappLink(product: Product) {
    const number = product.whatsapp ?? PLACEHOLDER_WHATSAPP;
    const text = `Halo, saya tertarik dengan ${product.name} dari etalase Ruang Mulya.`;

    return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

function ProductDetails({ product }: { product: Product }) {
    return (
        <dl className="grid grid-cols-[6.5rem_1fr] gap-x-4 border-t border-stone text-[0.9375rem]">
            <dt className="mm-muted border-b border-stone py-2.5 text-ink-soft">
                Pembuat
            </dt>
            <dd className="border-b border-stone py-2.5 text-ink">
                {product.maker ?? (
                    <span className="mm-muted text-ink-muted">
                        Nama pelaku UMKM
                    </span>
                )}
            </dd>
            <dt className="mm-muted border-b border-stone py-2.5 text-ink-soft">
                Harga
            </dt>
            <dd className="border-b border-stone py-2.5 text-ink">
                <span className="font-display font-semibold text-forest">
                    {formatRupiah(product.price)}
                </span>{' '}
                <span className="mm-muted text-ink-muted">
                    {product.priceUnit}
                </span>
            </dd>
            <dt className="mm-muted border-b border-stone py-2.5 text-ink-soft">
                Legalitas
            </dt>
            <dd className="border-b border-stone py-2.5">
                {product.legal?.verified ? (
                    <span className="inline-flex items-center gap-1.5 font-medium text-forest">
                        <BadgeCheck className="size-4" aria-hidden="true" />
                        {product.legal.type} {product.legal.number}
                    </span>
                ) : (
                    <span className="mm-muted text-ink-muted">
                        Belum diverifikasi
                    </span>
                )}
            </dd>
        </dl>
    );
}

function WhatsappButton({
    product,
    className,
}: {
    product: Product;
    className?: string;
}) {
    return (
        <a
            href={whatsappLink(product)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass('forest', className)}
            aria-label={`Hubungi pembuat ${product.name} lewat WhatsApp (membuka tab baru)`}
        >
            <MessageCircle className="size-4" aria-hidden="true" />
            Hubungi via WhatsApp
        </a>
    );
}

function FeaturedProduct({ product }: { product: Product }) {
    return (
        <article className="group grid gap-7 md:grid-cols-[1.1fr_1fr] md:gap-8">
            <Photo
                image={product.image}
                sizes="(min-width: 1280px) 32vw, (min-width: 768px) 50vw, 100vw"
                zoom
                className="aspect-[4/3] rounded-sm md:aspect-[4/5] lg:aspect-[5/6]"
            />
            <div className="flex flex-col">
                <p className="font-display text-[0.875rem] font-semibold text-terra-deep tabular-nums">
                    No. {product.number}
                </p>
                <h3 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.375rem)] leading-[1.05] font-bold tracking-[-0.03em] text-forest">
                    {product.name}
                </h3>
                <p className="mm-muted mt-3 text-[1rem] leading-relaxed text-ink-muted">
                    {product.description}
                </p>
                <div className="mt-6">
                    <ProductDetails product={product} />
                </div>
                <WhatsappButton product={product} className="mt-7 self-start" />
            </div>
        </article>
    );
}

function CompactProduct({ product }: { product: Product }) {
    return (
        <article className="group grid grid-cols-[7.5rem_1fr] gap-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
            <Photo
                image={product.image}
                sizes="11rem"
                zoom
                tagPosition="bottom-left"
                className="aspect-[3/4] rounded-sm"
            />
            <div className="flex min-w-0 flex-col">
                <p className="font-display text-[0.8125rem] font-semibold text-terra-deep tabular-nums">
                    No. {product.number}
                </p>
                <h3 className="mt-1 font-display text-[1.25rem] leading-tight font-bold tracking-[-0.02em] text-forest">
                    {product.name}
                </h3>
                <p className="mm-muted mt-2 text-[0.9375rem] leading-relaxed text-ink-muted">
                    {product.description}
                </p>
                <p className="mt-3 text-[0.9375rem]">
                    <span className="font-display font-semibold text-forest">
                        {formatRupiah(product.price)}
                    </span>{' '}
                    <span className="mm-muted text-ink-muted">
                        {product.priceUnit}
                    </span>
                </p>
                <p className="mm-muted mt-1 text-[0.8125rem] text-ink-muted">
                    Legalitas:{' '}
                    {product.legal?.verified
                        ? `${product.legal.type} ${product.legal.number}`
                        : 'belum diverifikasi'}
                </p>
                <a
                    href={whatsappLink(product)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Hubungi pembuat ${product.name} lewat WhatsApp (membuka tab baru)`}
                    className="mt-3 inline-flex min-h-11 items-center gap-2 self-start text-[0.9375rem] font-semibold text-forest underline decoration-terra decoration-2 underline-offset-[6px] transition-colors hover:text-teal"
                >
                    <MessageCircle className="size-4" aria-hidden="true" />
                    Hubungi via WhatsApp
                </a>
            </div>
        </article>
    );
}

export function MSMEShowcase() {
    const [category, setCategory] =
        useState<(typeof productCategories)[number]['id']>('semua');
    const visible = products.filter(
        (product) => category === 'semua' || product.category === category,
    );
    const [featured, ...rest] = visible;

    return (
        <section
            id="etalase"
            aria-labelledby="etalase-title"
            className="pt-24 sm:pt-36"
        >
            <Container>
                <Reveal className="grid gap-6 lg:grid-cols-12 lg:gap-10">
                    <div className="lg:col-span-7">
                        <Eyebrow>{msmeIntro.eyebrow}</Eyebrow>
                        <h2
                            id="etalase-title"
                            className="mt-5 font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1.03] font-bold tracking-[-0.035em] text-forest"
                        >
                            {msmeIntro.title}
                        </h2>
                    </div>
                    <div className="flex flex-col gap-4 self-end lg:col-span-5">
                        <p className="mm-muted text-[1rem] leading-relaxed text-ink-muted">
                            {msmeIntro.description}
                        </p>
                        <div className="flex flex-wrap items-start gap-3">
                            <SampleBadge />
                            <p className="mm-muted flex-1 basis-56 text-[0.8125rem] leading-snug text-ink-muted">
                                {msmeIntro.sampleNote}
                            </p>
                        </div>
                    </div>
                </Reveal>

                <div
                    className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-stone"
                    role="group"
                    aria-label="Saring produk menurut kategori"
                >
                    {productCategories.map((item) => {
                        const selected = category === item.id;

                        return (
                            <button
                                key={item.id}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => setCategory(item.id)}
                                className={cn(
                                    '-mb-px min-h-12 border-b-2 text-[0.9375rem] transition-colors duration-200',
                                    selected
                                        ? 'border-forest font-semibold text-forest'
                                        : 'mm-muted border-transparent text-ink-muted hover:border-stone hover:text-forest',
                                )}
                            >
                                {item.label}
                            </button>
                        );
                    })}
                    <p
                        className="mm-muted ml-auto text-[0.8125rem] text-ink-muted"
                        aria-live="polite"
                    >
                        {visible.length} produk
                    </p>
                </div>

                <div
                    key={category}
                    className="mt-10 grid gap-12 lg:grid-cols-12 lg:gap-10"
                >
                    {featured && (
                        <Reveal
                            className={cn(
                                rest.length > 0
                                    ? 'lg:col-span-12 xl:col-span-7'
                                    : 'lg:col-span-12',
                            )}
                        >
                            <FeaturedProduct product={featured} />
                        </Reveal>
                    )}
                    {rest.length > 0 && (
                        <div className="grid gap-10 md:grid-cols-2 lg:col-span-12 xl:col-span-5 xl:flex xl:flex-col xl:border-l xl:border-stone xl:pl-10">
                            {rest.map((product, index) => (
                                <Reveal
                                    key={product.id}
                                    delay={(index + 1) * 120}
                                >
                                    <CompactProduct product={product} />
                                </Reveal>
                            ))}
                        </div>
                    )}
                </div>

                <p className="mm-muted mt-12 border-t border-stone pt-5 text-[0.875rem] text-ink-muted">
                    {msmeIntro.note}
                </p>
            </Container>
        </section>
    );
}
