import { Head } from '@inertiajs/react';
import { ExternalLink, MapPin } from 'lucide-react';
import { AspirationForm } from '@/components/home/aspiration-form';
import { Mangrove, PlusMarks } from '@/components/home/ornaments';
import {
    Container,
    PageHeader,
    Reveal,
    textLinkClass,
} from '@/components/home/primitives';
import { contactIntro } from '@/data/homepage';
import { useKontak } from '@/hooks/use-kontak';

function Pending() {
    return (
        <span className="mm-muted text-ink-muted">
            Menunggu konfirmasi Pemerintah Desa
        </span>
    );
}

export default function Kontak() {
    const kontak = useKontak();
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(kontak.address)}`;

    const rows: { label: string; value: React.ReactNode }[] = [
        {
            label: 'Alamat kantor desa',
            value: (
                <>
                    <address className="not-italic">{kontak.address}</address>
                    <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={textLinkClass('mt-2 text-[1rem]')}
                    >
                        <MapPin className="size-4" aria-hidden="true" />
                        Buka di Google Maps
                        <span className="sr-only">(membuka tab baru)</span>
                    </a>
                </>
            ),
        },
        {
            label: 'Situs resmi',
            value: kontak.officialWebsite ? (
                <a
                    href={kontak.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={textLinkClass('text-[1.0625rem]')}
                >
                    {kontak.officialWebsiteLabel}
                    <ExternalLink className="size-4" aria-hidden="true" />
                    <span className="sr-only">(membuka tab baru)</span>
                </a>
            ) : (
                <Pending />
            ),
        },
        {
            label: 'WhatsApp',
            value: kontak.whatsapp ? (
                <a
                    href={`https://wa.me/${kontak.whatsapp}`}
                    className={textLinkClass('text-[1.0625rem]')}
                >
                    +{kontak.whatsapp}
                </a>
            ) : (
                <Pending />
            ),
        },
        {
            label: 'Email',
            value: kontak.email ? (
                <a
                    href={`mailto:${kontak.email}`}
                    className={textLinkClass('text-[1.0625rem]')}
                >
                    {kontak.email}
                </a>
            ) : (
                <Pending />
            ),
        },
        // Media sosial: satu baris saja selama belum ada akun yang dikonfirmasi.
        ...(kontak.socials.some((social) => social.href)
            ? kontak.socials
                  .filter((social) => social.href)
                  .map((social) => ({
                      label: social.label,
                      value: (
                          <a
                              href={social.href as string}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={textLinkClass('text-[1.0625rem]')}
                          >
                              Kunjungi {social.label}
                              <span className="sr-only">
                                  (membuka tab baru)
                              </span>
                          </a>
                      ),
                  }))
            : [{ label: 'Media sosial', value: <Pending /> }]),
    ];

    return (
        <>
            <Head title="Kontak">
                <meta name="description" content={contactIntro.description} />
            </Head>

            <PageHeader
                eyebrow={contactIntro.eyebrow}
                title={contactIntro.title}
                description={contactIntro.description}
            />

            <section
                aria-label="Kontak dan formulir aspirasi"
                className="relative overflow-hidden pb-16 sm:pb-20"
            >
                <Mangrove className="-right-28 hidden h-[22rem] w-[22rem] lg:block" />
                <PlusMarks />
                <Container className="relative">
                    <div className="grid gap-12 lg:grid-cols-12 lg:gap-x-0">
                        <Reveal className="lg:col-span-5 lg:pr-12">
                            <h2 className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] font-bold tracking-[-0.01em] text-navy">
                                Kontak desa
                            </h2>
                            <dl className="mt-6 divide-y divide-stone border-y border-stone">
                                {rows.map((row) => (
                                    <div
                                        key={row.label}
                                        className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-6"
                                    >
                                        <dt className="mm-muted text-[0.9375rem] text-ink-muted">
                                            {row.label}
                                        </dt>
                                        <dd className="flex flex-col items-start text-[1.0625rem] text-ink">
                                            {row.value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </Reveal>

                        <Reveal
                            delay={100}
                            className="border-t border-stone pt-12 lg:col-span-7 lg:border-t-0 lg:border-l lg:border-sky lg:pt-0 lg:pl-12"
                        >
                            <h2 className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] font-bold tracking-[-0.01em] text-navy">
                                Kirim aspirasi
                            </h2>
                            <p className="mm-muted mt-3 mb-8 max-w-[34rem] text-[1.0625rem] leading-[1.65] text-ink-muted">
                                Sampaikan usulan, laporan lingkungan, atau
                                pertanyaan untuk desa.
                            </p>
                            <AspirationForm />
                        </Reveal>
                    </div>
                </Container>
            </section>
        </>
    );
}
