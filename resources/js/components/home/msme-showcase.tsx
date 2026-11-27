import { MessageCircle } from 'lucide-react';
import { msmeIntro, products } from '@/data/homepage';
import type { Product } from '@/data/homepage';
import { Photo, PhotoCredit } from './photo';
import {
    buttonClass,
    Container,
    formatRupiah,
    Reveal,
    SampleBadge,
    SectionHeading,
} from './primitives';
import { CoastOrnament } from './ornaments';

/**
 * Tombol WhatsApp. Selama nomor pelaku UMKM belum diisi, tombol tidak
 * menuju ke mana pun dan tidak memuat nomor karangan. Begitu CMS mengisi
 * `whatsapp`, tombol menjadi tautan wa.me biasa.
 */
function WhatsappButton({ product }: { product: Product }) {
    const content = (
        <>
            <MessageCircle className="size-5" aria-hidden="true" />
            Hubungi via WhatsApp
        </>
    );

    if (!product.whatsapp) {
        return (
            <div className="flex flex-col items-start gap-1.5 lg:items-stretch">
                <button
                    type="button"
                    aria-disabled="true"
                    aria-describedby={`wa-${product.id}`}
                    className={buttonClass(
                        'outline',
                        'cursor-not-allowed whitespace-nowrap opacity-70 hover:bg-transparent hover:text-navy',
                    )}
                >
                    {content}
                </button>
                <span
                    id={`wa-${product.id}`}
                    className="mm-muted text-[0.75rem] text-ink-muted lg:text-center"
                >
                    Nomor pelaku UMKM menyusul
                </span>
            </div>
        );
    }

    const text = `Halo, saya tertarik dengan ${product.name} dari etalase UMKM Desa Marga Mulya.`;

    return (
        <a
            href={`https://wa.me/${product.whatsapp}?text=${encodeURIComponent(text)}`}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass('outline', 'whitespace-nowrap')}
            aria-label={`Hubungi pembuat ${product.name} lewat WhatsApp (membuka tab baru)`}
        >
            {content}
        </a>
    );
}

export function MSMEShowcase() {
    return (
        <section
            id="umkm"
            aria-labelledby="umkm-title"
            className="relative overflow-hidden py-16 sm:py-20 lg:py-24"
        >
            <CoastOrnament shape={5} corner="top-left" />
            <Container className="relative">
                <Reveal>
                    <SectionHeading
                        id="umkm-title"
                        eyebrow={msmeIntro.eyebrow}
                        badge={<SampleBadge />}
                        title={msmeIntro.title}
                        description={msmeIntro.sampleNote}
                    />
                </Reveal>

                <ul className="mt-10 border-b border-stone lg:mt-12">
                    {products.map((product, index) => (
                        <Reveal
                            as="li"
                            key={product.id}
                            delay={index * 90}
                            className="group grid gap-x-8 gap-y-4 border-t border-stone py-8 md:grid-cols-[10.5rem_minmax(0,1fr)] md:items-start lg:grid-cols-[10.5rem_minmax(0,1fr)_11rem_16rem] lg:items-center"
                        >
                            <Photo
                                image={product.image}
                                sizes="(min-width: 768px) 168px, 100vw"
                                zoom
                                className="aspect-[16/10] rounded-md md:row-span-3 md:aspect-[4/3] lg:row-span-1"
                            />

                            <div className="flex min-w-0 flex-col gap-1.5">
                                <h3 className="font-display text-[1.375rem] font-bold text-navy">
                                    {product.name}
                                </h3>
                                <p className="mm-muted text-[1rem] leading-snug text-ink-muted">
                                    {product.description}
                                </p>
                                <PhotoCredit
                                    image={product.image}
                                    className="mt-1"
                                />
                            </div>

                            <p className="flex flex-col md:col-start-2 lg:col-start-auto">
                                <span className="font-display text-[1.375rem] font-bold text-navy tabular-nums">
                                    {formatRupiah(product.price)}
                                </span>
                                <span className="mm-muted text-[0.8125rem] text-ink-muted">
                                    {product.priceUnit}
                                    {product.isSample ? ' · harga contoh' : ''}
                                </span>
                            </p>

                            <div className="md:col-start-2 lg:col-start-auto">
                                <WhatsappButton product={product} />
                            </div>
                        </Reveal>
                    ))}
                </ul>
            </Container>
        </section>
    );
}
