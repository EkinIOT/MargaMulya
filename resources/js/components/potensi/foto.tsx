import { Photo, PhotoCredit } from '@/components/home/photo';
import { images } from '@/data/homepage';
import { cn } from '@/lib/utils';
import type { FotoSumber } from '@/types/potensi';

type FotoProps = {
    foto: FotoSumber;
    alt: string;
    sizes: string;
    className?: string;
    imgClassName?: string;
    zoom?: boolean;
    priority?: boolean;
    showTag?: boolean;
    tagPosition?: 'top-left' | 'top-right' | 'bottom-left';
};

/**
 * Foto dari CMS. Foto bawaan memakai srcset WebP situs dan label "Foto ilustrasi"
 * bila stok. Foto unggahan admin dimuat apa adanya dari /media.
 */
export function FotoCms({
    foto,
    alt,
    sizes,
    className,
    imgClassName,
    zoom,
    priority,
    showTag,
    tagPosition,
}: FotoProps) {
    if (foto.imageKey && images[foto.imageKey]) {
        return (
            <Photo
                image={foto.imageKey}
                alt={alt}
                sizes={sizes}
                className={className}
                imgClassName={imgClassName}
                zoom={zoom}
                priority={priority}
                showTag={showTag}
                tagPosition={tagPosition}
            />
        );
    }

    return (
        <div className={cn('relative overflow-hidden bg-stone', className)}>
            {foto.src && (
                <img
                    src={foto.src}
                    alt={alt}
                    loading={priority ? 'eager' : 'lazy'}
                    decoding="async"
                    className={cn(
                        'absolute inset-0 h-full w-full object-cover',
                        zoom &&
                            'transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.03]',
                        imgClassName,
                    )}
                />
            )}
        </div>
    );
}

/** Kredit foto. Foto bawaan mencantumkan pembuat dan lisensi, foto unggahan tidak perlu. */
export function KreditFoto({
    foto,
    className,
    tone,
}: {
    foto: FotoSumber;
    className?: string;
    tone?: 'light' | 'dark';
}) {
    if (!foto.imageKey || !images[foto.imageKey]) {
        return null;
    }

    return (
        <PhotoCredit image={foto.imageKey} className={className} tone={tone} />
    );
}
