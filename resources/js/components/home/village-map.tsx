import { Link } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import { office } from '@/data/homepage';
import { cn } from '@/lib/utils';

/** Peta wilayah desa dari Google Maps, dengan tautan buka di aplikasi peta. */
export function VillageMap({ className }: { className?: string }) {
    return (
        <div className={cn('flex flex-col gap-3', className)}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg border border-stone bg-wash sm:aspect-[16/9]">
                <iframe
                    title="Peta wilayah Desa Marga Mulya"
                    src={office.mapEmbedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="absolute inset-0 h-full w-full border-0"
                />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 text-[0.875rem]">
                <p className="mm-muted text-ink-muted">
                    Peta dari Google Maps. Lokasi UMKM, fasilitas, titik
                    evakuasi, dan zona rawan rob ada di{' '}
                    <Link
                        href="/peta-desa"
                        className="font-semibold text-navy underline decoration-[1.5px] underline-offset-4 hover:text-steel"
                    >
                        Peta Desa
                    </Link>
                    .
                </p>
                <a
                    href={office.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 font-semibold text-navy underline decoration-[1.5px] underline-offset-4 hover:text-steel"
                >
                    Buka di Google Maps
                    <ExternalLink className="size-4" aria-hidden="true" />
                    <span className="sr-only">(membuka tab baru)</span>
                </a>
            </div>
        </div>
    );
}
