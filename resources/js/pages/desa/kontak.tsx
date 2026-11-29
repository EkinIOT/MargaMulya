import { Head, usePage } from '@inertiajs/react';
import { Clock, ExternalLink, MapPin, MessageCircle } from 'lucide-react';
import { AspirationForm } from '@/components/home/aspiration-form';
import { ArusTengah, CoastOrnament } from '@/components/home/ornaments';
import {
    buttonClass,
    Container,
    Reveal,
    textLinkClass,
} from '@/components/home/primitives';
import { VillageMap } from '@/components/home/village-map';
import { contactIntro } from '@/data/homepage';
import { useKontak } from '@/hooks/use-kontak';

const hari = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

function Pending() {
    return (
        <span className="mm-muted text-ink-muted">
            Menunggu konfirmasi Pemerintah Desa
        </span>
    );
}

function Kolom({
    icon: Icon,
    judul,
    children,
}: {
    icon: typeof MapPin;
    judul: string;
    children: React.ReactNode;
}) {
    return (
        <div className="flex flex-col gap-5 py-8 first:pt-0 last:pb-0 md:px-8 md:py-0 md:first:pl-0 md:last:pr-0">
            <div className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-navy text-white">
                    <Icon className="size-5" aria-hidden="true" />
                </span>
                <h2 className="font-display text-[1.25rem] font-bold text-navy">
                    {judul}
                </h2>
            </div>
            {children}
        </div>
    );
}

export default function Kontak() {
    const kontak = useKontak();
    const { jamPelayanan } = usePage().props;
    const jam =
        jamPelayanan.length > 0
            ? jamPelayanan
            : hari.map((day) => ({ day, time: null }));
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(kontak.address)}`;
    const sosial = kontak.socials.filter((social) => social.href);

    const saluran: { label: string; value: React.ReactNode }[] = [
        {
            label: 'Situs resmi',
            value: kontak.officialWebsite ? (
                <a
                    href={kontak.officialWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={textLinkClass('text-[1rem]')}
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
            label: 'Email',
            value: kontak.email ? (
                <a
                    href={`mailto:${kontak.email}`}
                    className={textLinkClass('text-[1rem]')}
                >
                    {kontak.email}
                </a>
            ) : (
                <Pending />
            ),
        },
        ...(sosial.length > 0
            ? sosial.map((social) => ({
                  label: social.label,
                  value: (
                      <a
                          href={social.href as string}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={textLinkClass('text-[1rem]')}
                      >
                          Kunjungi {social.label}
                          <span className="sr-only">(membuka tab baru)</span>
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

            <h1 className="sr-only">Kontak Desa Marga Mulya</h1>

            <section
                aria-label="Kantor, jam pelayanan, dan saluran komunikasi"
                className="relative overflow-hidden border-y border-sky bg-wash py-10 sm:py-14"
            >
                <CoastOrnament
                    shape={2}
                    tone="wash"
                    corner="bottom-right"
                    size="lg"
                />
                <ArusTengah variant={2} tone="wash" />
                <Container className="relative">
                    <Reveal className="grid divide-y divide-sand/70 md:grid-cols-3 md:divide-x md:divide-y-0">
                        <Kolom icon={MapPin} judul="Kantor desa">
                            <address className="text-[1.0625rem] leading-relaxed text-ink not-italic">
                                {kontak.address}
                            </address>
                            <a
                                href={mapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={buttonClass('outline', 'self-start')}
                            >
                                Buka di Google Maps
                                <ExternalLink
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                <span className="sr-only">
                                    (membuka tab baru)
                                </span>
                            </a>
                        </Kolom>

                        <Kolom icon={Clock} judul="Jam pelayanan">
                            <ul className="divide-y divide-sand/60 border-y border-sand/60">
                                {jam.map((row) => (
                                    <li
                                        key={row.day}
                                        className="flex justify-between gap-4 py-2.5 text-[0.9375rem]"
                                    >
                                        <span className="text-ink">
                                            {row.day}
                                        </span>
                                        <span className="mm-muted text-right text-ink-muted">
                                            {row.time ?? 'Menunggu konfirmasi'}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </Kolom>

                        <Kolom icon={MessageCircle} judul="Hubungi kami">
                            {kontak.whatsapp ? (
                                <a
                                    href={`https://wa.me/${kontak.whatsapp}`}
                                    className={buttonClass(
                                        'primary',
                                        'self-start',
                                    )}
                                >
                                    WhatsApp +{kontak.whatsapp}
                                </a>
                            ) : (
                                <p className="flex flex-col gap-0.5 text-[1rem]">
                                    <span className="font-semibold text-ink">
                                        WhatsApp
                                    </span>
                                    <Pending />
                                </p>
                            )}
                            <dl className="divide-y divide-sand/60 border-y border-sand/60">
                                {saluran.map((row) => (
                                    <div
                                        key={row.label}
                                        className="flex flex-col gap-0.5 py-3"
                                    >
                                        <dt className="mm-muted text-[0.8125rem] text-ink-muted">
                                            {row.label}
                                        </dt>
                                        <dd className="text-[1rem] text-ink">
                                            {row.value}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </Kolom>
                    </Reveal>
                </Container>
            </section>

            <section
                aria-label="Formulir aspirasi dan peta"
                className="py-10 sm:py-14"
            >
                <Container className="grid gap-14 lg:grid-cols-12 lg:gap-x-14">
                    <Reveal className="lg:col-span-7">
                        <h2 className="font-display text-[clamp(1.75rem,3vw,2.375rem)] leading-tight font-bold tracking-[-0.01em] text-navy">
                            Kirim aspirasi
                        </h2>
                        <p className="mm-muted mt-3 mb-8 max-w-[34rem] text-[1.0625rem] leading-[1.65] text-ink-muted">
                            Sampaikan usulan, laporan lingkungan, atau
                            pertanyaan untuk desa.
                        </p>
                        <AspirationForm />
                    </Reveal>
                    <Reveal delay={100} className="lg:col-span-5">
                        <div className="lg:sticky lg:top-28">
                            <h2 className="mb-4 font-display text-[1.25rem] font-bold text-navy">
                                Lokasi
                            </h2>
                            <VillageMap />
                        </div>
                    </Reveal>
                </Container>
            </section>
        </>
    );
}
