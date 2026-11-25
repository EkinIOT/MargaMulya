import { ExternalLink } from 'lucide-react';
import { site } from '@/data/homepage';

/** Strip identitas di atas navbar: wilayah dan tautan ke situs resmi desa. */
export function UtilityBar() {
    return (
        <div className="bg-forest text-white">
            <div className="mx-auto flex min-h-9 max-w-[1280px] items-center justify-between gap-4 px-5 text-[0.8125rem] sm:px-8">
                <p className="hidden md:block">
                    {site.village} · {site.district} · {site.regency} ·{' '}
                    {site.province}
                </p>
                <a
                    href={site.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-9 items-center gap-1.5 text-white/90 no-underline hover:text-white hover:underline hover:underline-offset-4"
                >
                    Situs resmi desa: {site.officialWebsiteLabel}
                    <ExternalLink className="size-3.5" aria-hidden="true" />
                    <span className="sr-only">(membuka tab baru)</span>
                </a>
            </div>
        </div>
    );
}
