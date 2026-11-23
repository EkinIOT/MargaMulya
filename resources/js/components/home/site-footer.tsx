import { ExternalLink, Facebook, Instagram, Youtube } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { images, navItems, site } from '@/data/homepage';
import { Container } from './primitives';
import { Wordmark } from './site-navbar';

const socialIcons: Record<string, LucideIcon> = {
    instagram: Instagram,
    facebook: Facebook,
    youtube: Youtube,
};

function Pending({ children }: { children: string }) {
    return (
        <span className="mm-muted-dark text-mist/80 italic">{children}</span>
    );
}

export function SiteFooter() {
    const credits = Object.values(images);

    return (
        <footer
            id="kontak"
            aria-labelledby="kontak-title"
            className="bg-forest-deep text-white"
        >
            <Container className="pt-20 pb-10 sm:pt-24">
                <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-12 lg:gap-10">
                    <div className="lg:col-span-4">
                        <Wordmark tone="light" className="text-[1.375rem]" />
                        <p className="mm-muted-dark mt-4 max-w-[22rem] text-[0.9375rem] leading-relaxed text-mist">
                            Platform informasi {site.village}, {site.district},{' '}
                            {site.regency}, {site.province}.
                        </p>
                        <a
                            href={site.officialWebsite}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-6 inline-flex min-h-11 items-center gap-2 text-[0.9375rem] font-semibold text-white underline decoration-terra-soft decoration-2 underline-offset-[6px] hover:text-terra-soft"
                        >
                            Situs resmi: {site.officialWebsiteLabel}
                            <ExternalLink
                                className="size-4"
                                aria-hidden="true"
                            />
                            <span className="sr-only">(membuka tab baru)</span>
                        </a>
                    </div>

                    <nav
                        aria-label="Navigasi bawah"
                        className="lg:col-span-3 lg:col-start-6"
                    >
                        <h2 className="text-[0.8125rem] font-semibold tracking-[0.08em] text-terra-soft uppercase">
                            Jelajahi
                        </h2>
                        <ul className="mt-4 grid grid-cols-2 gap-x-6">
                            {navItems.map((item) => (
                                <li key={item.section}>
                                    <a
                                        href={item.href}
                                        className="inline-flex min-h-10 items-center text-[0.9375rem] text-mist-soft no-underline transition-colors hover:text-white hover:underline hover:underline-offset-4"
                                    >
                                        {item.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <div className="lg:col-span-4">
                        <h2
                            id="kontak-title"
                            className="text-[0.8125rem] font-semibold tracking-[0.08em] text-terra-soft uppercase"
                        >
                            Kontak desa
                        </h2>
                        <dl className="mt-4 grid gap-4 text-[0.9375rem]">
                            <div>
                                <dt className="mm-muted-dark text-[0.8125rem] text-mist/80">
                                    Alamat kantor desa
                                </dt>
                                <dd className="mt-1 leading-relaxed text-white">
                                    {site.address}
                                </dd>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <dt className="mm-muted-dark text-[0.8125rem] text-mist/80">
                                        WhatsApp
                                    </dt>
                                    <dd className="mt-1">
                                        {site.whatsapp ? (
                                            <a
                                                href={`https://wa.me/${site.whatsapp}`}
                                                className="text-white underline underline-offset-4"
                                            >
                                                +{site.whatsapp}
                                            </a>
                                        ) : (
                                            <Pending>
                                                Menunggu konfirmasi
                                            </Pending>
                                        )}
                                    </dd>
                                </div>
                                <div>
                                    <dt className="mm-muted-dark text-[0.8125rem] text-mist/80">
                                        Email
                                    </dt>
                                    <dd className="mt-1">
                                        {site.email ? (
                                            <a
                                                href={`mailto:${site.email}`}
                                                className="text-white underline underline-offset-4"
                                            >
                                                {site.email}
                                            </a>
                                        ) : (
                                            <Pending>
                                                Menunggu konfirmasi
                                            </Pending>
                                        )}
                                    </dd>
                                </div>
                            </div>
                            <div>
                                <dt className="mm-muted-dark text-[0.8125rem] text-mist/80">
                                    Media sosial
                                </dt>
                                <dd className="mt-2 flex flex-wrap gap-2">
                                    {site.socials.map((social) => {
                                        const Icon = socialIcons[social.id];

                                        return social.href ? (
                                            <a
                                                key={social.id}
                                                href={social.href}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex size-11 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:border-white hover:bg-white/10"
                                                aria-label={`${social.label} desa (membuka tab baru)`}
                                            >
                                                <Icon
                                                    className="size-[1.125rem]"
                                                    aria-hidden="true"
                                                />
                                            </a>
                                        ) : (
                                            <span
                                                key={social.id}
                                                className="inline-flex size-11 items-center justify-center rounded-full border border-dashed border-white/25 text-mist/70"
                                                title={`Akun ${social.label} desa belum ditautkan`}
                                            >
                                                <Icon
                                                    className="size-[1.125rem]"
                                                    aria-hidden="true"
                                                />
                                                <span className="sr-only">
                                                    {social.label}: akun belum
                                                    ditautkan
                                                </span>
                                            </span>
                                        );
                                    })}
                                </dd>
                            </div>
                        </dl>
                    </div>
                </div>

                <p
                    aria-hidden="true"
                    className="mt-20 font-display text-[clamp(2.5rem,10.6vw,9.5rem)] leading-[1.05] font-bold tracking-[-0.05em] whitespace-nowrap text-white/[0.09] select-none"
                >
                    Ruang Mulya
                </p>

                <div className="mt-8 flex flex-col gap-4 border-t border-white/15 pt-6 text-[0.8125rem] text-mist/90 md:flex-row md:items-start md:justify-between">
                    <p className="mm-muted-dark">
                        © 2026 {site.name}. Angka bertanda Data Contoh belum
                        merupakan data resmi desa.
                    </p>
                    <details className="group md:max-w-[34rem] md:text-right">
                        <summary className="mm-muted-dark inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-semibold text-white hover:underline hover:underline-offset-4 [&::-webkit-details-marker]:hidden">
                            Kredit foto ({credits.length})
                            <span
                                aria-hidden="true"
                                className="transition-transform duration-200 group-open:rotate-45"
                            >
                                +
                            </span>
                        </summary>
                        <ul className="mt-2 grid gap-1.5 text-left leading-snug">
                            {credits.map((credit) => (
                                <li key={credit.file} className="mm-muted-dark">
                                    <a
                                        href={credit.credit.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-mist-soft underline underline-offset-2 hover:text-white"
                                    >
                                        {credit.credit.title}
                                    </a>
                                    {' · '}
                                    {credit.credit.author} ·{' '}
                                    {credit.credit.license} ·{' '}
                                    {credit.credit.source}
                                    {credit.illustrative
                                        ? ' · ilustrasi'
                                        : ' · foto Desa Marga Mulya'}
                                </li>
                            ))}
                        </ul>
                    </details>
                </div>
            </Container>
        </footer>
    );
}
