import { Link, usePage } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import { footerLinks, images, site } from '@/data/homepage';
import { Contour } from './ornaments';
import { buttonClass, Container } from './primitives';
import { Wordmark } from './site-navbar';
import { useKontak } from '@/hooks/use-kontak';

function Pending({ children }: { children: string }) {
    return <span className="mm-muted-dark text-mist">{children}</span>;
}

export function SiteFooter() {
    const kontak = useKontak();
    const masuk = Boolean(usePage().props.auth?.user);
    const credits = Object.values(images);

    return (
        <footer
            aria-labelledby="footer-title"
            className="mm-dark relative overflow-hidden bg-navy-deep text-white"
        >
            <Contour
                tone="dark"
                className="h-52 w-[min(22rem,55%)] opacity-60"
            />
            <Container className="relative pt-20 pb-24 sm:pt-24 sm:pb-10">
                <div className="grid gap-14 lg:grid-cols-12 lg:gap-x-6">
                    <div className="flex flex-col gap-5 lg:col-span-5">
                        <h2 id="footer-title" className="sr-only">
                            Kontak dan tautan
                        </h2>
                        <Wordmark tone="light" className="text-[1.625rem]" />
                        <p className="mm-muted-dark text-[1.125rem] text-mist-soft">
                            Potensi Lokal. Lingkungan Lestari.
                        </p>
                        <address className="mm-muted-dark max-w-[23rem] text-[0.9375rem] leading-[1.7] text-mist-soft not-italic">
                            {kontak.address}
                            <br />
                            WhatsApp:{' '}
                            {kontak.whatsapp ? (
                                <a
                                    href={`https://wa.me/${kontak.whatsapp}`}
                                    className="text-white underline underline-offset-4"
                                >
                                    +{kontak.whatsapp}
                                </a>
                            ) : (
                                <Pending>menunggu konfirmasi</Pending>
                            )}
                            <br />
                            Email:{' '}
                            {kontak.email ? (
                                <a
                                    href={`mailto:${kontak.email}`}
                                    className="text-white underline underline-offset-4"
                                >
                                    {kontak.email}
                                </a>
                            ) : (
                                <Pending>menunggu konfirmasi</Pending>
                            )}
                        </address>
                        {kontak.officialWebsite && (
                            <div className="pt-1">
                                <a
                                    href={kontak.officialWebsite}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={buttonClass('outline-light')}
                                >
                                    {kontak.officialWebsiteLabel}
                                    <ExternalLink
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    <span className="sr-only">
                                        (membuka tab baru)
                                    </span>
                                </a>
                            </div>
                        )}
                    </div>

                    <nav
                        aria-label="Navigasi bawah"
                        className="lg:col-span-5 lg:col-start-8"
                    >
                        <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-sand uppercase">
                            Menu
                        </p>
                        <ul className="mt-5 grid grid-cols-2 gap-x-8">
                            {footerLinks.map((item) => (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        prefetch
                                        className="inline-flex min-h-11 items-center text-[1rem] text-white no-underline transition-colors hover:underline hover:underline-offset-4"
                                    >
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>

                <div className="mt-16 flex flex-col gap-4 border-t border-line-dark pt-6 text-[0.8125rem] text-mist md:flex-row md:items-start md:justify-between">
                    <div className="flex flex-col gap-1">
                        <p className="mm-muted-dark">© 2026 {site.name}</p>
                        <p className="mm-muted-dark">
                            Data Contoh adalah data ilustrasi, bukan data resmi
                            desa.
                        </p>
                        <p className="mm-muted-dark">
                            Prototipe untuk IIT Challenge 2026, bukan situs
                            resmi Pemerintah Desa.
                        </p>
                        <p>
                            <Link
                                href="/admin"
                                className="inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-[6px]"
                            >
                                {masuk ? 'Dashboard admin' : 'Masuk admin'}
                            </Link>
                        </p>
                    </div>
                    <details className="group md:max-w-[34rem]">
                        <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-1.5 font-semibold text-white underline underline-offset-[6px] [&::-webkit-details-marker]:hidden">
                            Kredit foto ({credits.length})
                            <span
                                aria-hidden="true"
                                className="transition-transform duration-200 group-open:rotate-45"
                            >
                                +
                            </span>
                        </summary>
                        <ul className="mt-2 grid gap-1.5 leading-snug">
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
