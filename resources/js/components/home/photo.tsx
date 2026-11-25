import { images } from '@/data/homepage';
import type { ImageKey } from '@/data/homepage';
import { cn } from '@/lib/utils';

const BASE = '/images/beranda';

type PhotoProps = {
    image: ImageKey;
    /** Nilai atribut `sizes` sesuai lebar tampil gambar. */
    sizes: string;
    className?: string;
    imgClassName?: string;
    /** Gambar di atas lipatan: dimuat segera, bukan lazy. */
    priority?: boolean;
    /** Tampilkan label "Foto ilustrasi" untuk foto stok. */
    showTag?: boolean;
    tagPosition?: 'top-left' | 'top-right' | 'bottom-left';
    /** Aktifkan zoom halus saat kursor di atas gambar induk `group`. */
    zoom?: boolean;
    alt?: string;
};

export function srcSet(key: ImageKey) {
    const asset = images[key];

    return asset.widths
        .map((w) => `${BASE}/${asset.file}-${w}.webp ${w}w`)
        .join(', ');
}

export function src(key: ImageKey, index = 0) {
    const asset = images[key];

    return `${BASE}/${asset.file}-${asset.widths[index]}.webp`;
}

/**
 * Gambar responsif dengan srcset WebP. Wadahnya yang menentukan rasio
 * (lewat kelas aspect-*), jadi tata letak tidak bergeser saat dimuat.
 */
export function Photo({
    image,
    sizes,
    className,
    imgClassName,
    priority = false,
    showTag = false,
    tagPosition = 'top-left',
    zoom = false,
    alt,
}: PhotoProps) {
    const asset = images[image];
    const largest = asset.widths[asset.widths.length - 1];

    return (
        <div className={cn('relative overflow-hidden bg-stone', className)}>
            <img
                src={src(image, asset.widths.length - 1)}
                srcSet={srcSet(image)}
                sizes={sizes}
                width={largest}
                height={Math.round(largest / asset.ratio)}
                alt={alt ?? asset.alt}
                loading={priority ? 'eager' : 'lazy'}
                decoding={priority ? 'sync' : 'async'}
                fetchPriority={priority ? 'high' : 'auto'}
                className={cn(
                    'absolute inset-0 h-full w-full object-cover',
                    zoom &&
                        'transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]',
                    imgClassName,
                )}
            />
            {showTag && asset.illustrative && (
                <span
                    className={cn(
                        'absolute z-10 rounded-[4px] bg-ink/75 px-2 py-1 text-[0.6875rem] leading-none font-medium text-white',
                        tagPosition === 'top-left' && 'top-3 left-3',
                        tagPosition === 'top-right' && 'top-3 right-3',
                        tagPosition === 'bottom-left' && 'bottom-3 left-3',
                    )}
                >
                    Foto ilustrasi
                </span>
            )}
        </div>
    );
}

/**
 * Keterangan foto: untuk foto stok tertulis "Foto ilustrasi", untuk foto
 * asli desa tertulis "Foto". Pembuat dan lisensi selalu ditampilkan.
 */
export function PhotoCredit({
    image,
    className,
    tone = 'light',
}: {
    image: ImageKey;
    className?: string;
    tone?: 'light' | 'dark';
}) {
    const asset = images[image];
    const author = asset.credit.author.startsWith('Penulis')
        ? null
        : asset.credit.author;
    const parts = [author, asset.credit.license].filter(Boolean).join(', ');

    return (
        <p
            className={cn(
                'text-[0.75rem]',
                tone === 'light'
                    ? 'mm-muted text-ink-muted'
                    : 'mm-muted-dark text-mist',
                className,
            )}
        >
            {asset.illustrative ? 'Foto ilustrasi' : 'Foto'} · {parts}
        </p>
    );
}
