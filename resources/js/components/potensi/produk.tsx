import { MessageCircle } from 'lucide-react';
import {
    SampleBadge,
    buttonClass,
    formatRupiah,
} from '@/components/home/primitives';
import { cn } from '@/lib/utils';
import type { Produk } from '@/types/potensi';
import { FotoCms, KreditFoto } from './foto';
import { Lembar } from './lembar';

/* ------------------------------------------------------------------ */
/* Tombol pesan lewat WhatsApp                                         */
/* ------------------------------------------------------------------ */

function pesanWhatsapp(produk: Produk): string {
    const harga =
        produk.price !== null
            ? ` (${formatRupiah(produk.price)}${produk.priceUnit ? ` ${produk.priceUnit}` : ''})`
            : '';

    return `Halo, saya tertarik dengan ${produk.name}${harga} dari katalog UMKM Desa Marga Mulya. Apakah masih tersedia?`;
}

/**
 * Selama nomor pelaku UMKM belum diisi di CMS, tombol tidak menuju ke mana pun
 * dan tidak memuat nomor karangan. Begitu nomor diisi, tombol menjadi tautan wa.me.
 */
export function TombolWhatsapp({
    produk,
    varian = 'solid',
    teks = 'Pesan lewat WhatsApp',
    className,
}: {
    produk: Produk;
    varian?: 'solid' | 'terang' | 'garis';
    /** Label tombol. Kartu sempit memakai yang lebih pendek. */
    teks?: string;
    className?: string;
}) {
    const gaya = {
        solid: 'bg-navy text-white hover:bg-navy-deep',
        terang: 'bg-cream text-navy hover:bg-white',
        garis: 'border-[1.5px] border-navy text-navy hover:bg-navy hover:text-white',
    }[varian];

    if (!produk.whatsapp) {
        return (
            <div className={cn('flex flex-col gap-1.5', className)}>
                <button
                    type="button"
                    aria-disabled="true"
                    aria-describedby={`wa-${produk.id}`}
                    className={cn(
                        buttonClass('outline'),
                        'w-full cursor-not-allowed px-4 whitespace-nowrap',
                        varian === 'terang'
                            ? 'border-mist/60 text-mist-soft hover:bg-transparent hover:text-mist-soft'
                            : 'border-ink-muted text-ink-muted hover:bg-transparent hover:text-ink-muted',
                    )}
                >
                    <MessageCircle className="size-5" aria-hidden="true" />
                    {teks}
                </button>
                <span
                    id={`wa-${produk.id}`}
                    className={cn(
                        'text-[0.8125rem]',
                        varian === 'terang'
                            ? 'mm-muted-dark text-mist-soft'
                            : 'mm-muted text-ink-muted',
                    )}
                >
                    Nomor pelaku UMKM menyusul
                </span>
            </div>
        );
    }

    return (
        <a
            href={`https://wa.me/${produk.whatsapp}?text=${encodeURIComponent(pesanWhatsapp(produk))}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Pesan ${produk.name} lewat WhatsApp (membuka tab baru)`}
            className={cn(
                'group/btn inline-flex min-h-12 w-full items-center justify-center gap-2.5 rounded-lg px-4 text-[0.9375rem] font-semibold whitespace-nowrap no-underline transition-colors duration-200',
                gaya,
                className,
            )}
        >
            <MessageCircle className="size-5" aria-hidden="true" />
            {teks}
        </a>
    );
}

/* ------------------------------------------------------------------ */
/* Harga                                                               */
/* ------------------------------------------------------------------ */

export function Harga({
    produk,
    tone = 'light',
    besar = false,
}: {
    produk: Produk;
    tone?: 'light' | 'dark';
    besar?: boolean;
}) {
    const gelap = tone === 'dark';

    if (produk.price === null) {
        return (
            <p
                className={cn(
                    'text-[0.9375rem] font-semibold',
                    gelap ? 'text-white' : 'text-navy',
                )}
            >
                Tanyakan harga ke penjual
            </p>
        );
    }

    return (
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span
                className={cn(
                    'font-display font-bold tabular-nums',
                    besar ? 'text-[2rem]' : 'text-[1.375rem]',
                    gelap ? 'text-white' : 'text-navy',
                )}
            >
                {formatRupiah(produk.price)}
            </span>
            {(produk.priceUnit || produk.isSample) && (
                <span
                    className={cn(
                        'text-[0.8125rem]',
                        gelap
                            ? 'mm-muted-dark text-mist-soft'
                            : 'mm-muted text-ink-muted',
                    )}
                >
                    {produk.priceUnit}
                    {produk.priceUnit && produk.isSample ? ' · ' : ''}
                    {produk.isSample ? 'harga contoh' : ''}
                </span>
            )}
        </p>
    );
}

/* ------------------------------------------------------------------ */
/* Kartu produk                                                        */
/* ------------------------------------------------------------------ */

/**
 * Kartu katalog: foto persegi sebagai fokus, lalu nama, penjual, harga, dan
 * pemesanan. Seluruh kartu bisa diklik untuk membuka detail.
 * `mendatar`: foto di kiri, dipakai bila katalog baru berisi satu produk.
 */
export function KartuProduk({
    produk,
    onBuka,
    mendatar = false,
}: {
    produk: Produk;
    onBuka: (produk: Produk) => void;
    mendatar?: boolean;
}) {
    return (
        <article
            className={cn(
                'group relative flex h-full overflow-hidden rounded-xl border border-stone bg-white transition-shadow duration-200 focus-within:shadow-md hover:shadow-md',
                mendatar ? 'flex-col sm:flex-row' : 'flex-col',
            )}
        >
            <div className={cn('relative', mendatar && 'sm:w-1/2 sm:shrink-0')}>
                <FotoCms
                    foto={produk}
                    alt={produk.name}
                    sizes={
                        mendatar
                            ? '(min-width: 640px) 440px, 100vw'
                            : '(min-width: 1280px) 290px, (min-width: 640px) 33vw, 100vw'
                    }
                    zoom
                    showTag
                    tagPosition="bottom-left"
                    className={
                        mendatar
                            ? 'aspect-[4/3]'
                            : 'aspect-[4/3] sm:aspect-square'
                    }
                />
                {produk.featured && (
                    <span className="absolute top-3 left-3 rounded-[4px] bg-navy px-2.5 py-1.5 text-[0.75rem] leading-none font-semibold text-white">
                        Unggulan
                    </span>
                )}
            </div>

            <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
                <div className="flex flex-col gap-1">
                    <p className="text-[0.75rem] font-semibold tracking-[0.1em] text-steel uppercase">
                        {produk.category}
                    </p>
                    <h3 className="font-display text-[1.1875rem] leading-snug font-bold text-navy">
                        <button
                            type="button"
                            onClick={() => onBuka(produk)}
                            className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy"
                            aria-label={`Lihat detail ${produk.name}`}
                        >
                            {produk.name}
                        </button>
                    </h3>
                    <p className="mm-muted text-[0.875rem] text-ink-muted">
                        {produk.maker ?? 'Pelaku UMKM Desa Marga Mulya'}
                    </p>
                </div>

                <Harga produk={produk} />

                <p className="mm-muted line-clamp-2 text-[0.9375rem] leading-relaxed text-ink-muted">
                    {produk.description}
                </p>

                <div className="relative z-10 mt-auto pt-1">
                    {produk.whatsapp ? (
                        <TombolWhatsapp
                            produk={produk}
                            varian="garis"
                            teks="Pesan WhatsApp"
                        />
                    ) : (
                        <p className="mm-muted flex items-center gap-2 text-[0.8125rem] text-ink-muted">
                            <MessageCircle
                                className="size-4 shrink-0"
                                aria-hidden="true"
                            />
                            Nomor WhatsApp penjual menyusul
                        </p>
                    )}
                </div>
            </div>
        </article>
    );
}

/* ------------------------------------------------------------------ */
/* Detail produk                                                       */
/* ------------------------------------------------------------------ */

export function DetailProduk({
    produk,
    onTutup,
}: {
    produk: Produk | null;
    onTutup: () => void;
}) {
    return (
        <Lembar
            open={produk !== null}
            onClose={onTutup}
            judul={produk?.name ?? 'Detail produk'}
            deskripsi="Detail produk dan tombol pesan lewat WhatsApp."
        >
            {produk && (
                <div className="grid md:grid-cols-2">
                    <figure className="flex flex-col bg-wash">
                        <FotoCms
                            foto={produk}
                            alt={produk.name}
                            sizes="(min-width: 768px) 480px, 100vw"
                            showTag
                            className="aspect-[4/3] md:aspect-auto md:min-h-[26rem] md:flex-1"
                        />
                        <figcaption className="px-5 py-3">
                            <KreditFoto foto={produk} />
                        </figcaption>
                    </figure>

                    <div className="flex flex-col gap-5 p-6 sm:p-8">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-[4px] bg-navy px-2.5 py-1.5 text-[0.75rem] leading-none font-semibold text-white">
                                {produk.category}
                            </span>
                            {produk.featured && (
                                <span className="rounded-[4px] border border-navy px-2.5 py-1.5 text-[0.75rem] leading-none font-semibold text-navy">
                                    Unggulan
                                </span>
                            )}
                            {produk.isSample && <SampleBadge />}
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <h2
                                aria-hidden="true"
                                className="font-display text-[1.75rem] leading-[1.12] font-bold text-navy"
                            >
                                {produk.name}
                            </h2>
                            <p className="mm-muted text-[1rem] text-ink-muted">
                                {produk.maker ?? 'Pelaku UMKM Desa Marga Mulya'}
                            </p>
                        </div>

                        <Harga produk={produk} besar />

                        <p className="text-[1.0625rem] leading-[1.7] text-ink">
                            {produk.description}
                        </p>

                        <div className="mt-auto flex flex-col gap-3 border-t border-stone pt-5">
                            <TombolWhatsapp produk={produk} />
                            <p className="mm-muted text-[0.8125rem] leading-relaxed text-ink-muted">
                                Pesanan, harga akhir, dan pembayaran disepakati
                                langsung dengan penjual lewat WhatsApp. Situs
                                ini tidak memproses pembayaran.
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </Lembar>
    );
}
