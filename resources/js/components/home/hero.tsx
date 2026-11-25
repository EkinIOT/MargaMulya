import {
    ArrowRight,
    CalendarDays,
    Megaphone,
    MessageSquare,
} from 'lucide-react';
import { hero, images } from '@/data/homepage';
import { Photo } from './photo';
import { AppLink, Container } from './primitives';

const icons = {
    pengumuman: Megaphone,
    agenda: CalendarDays,
    aspirasi: MessageSquare,
} as const;

/**
 * Banner foto Kantor Desa selebar layar, lalu tiga tombol layanan
 * yang menumpang di tepi bawah banner.
 */
export function Hero() {
    const credit = images[hero.image].credit;

    return (
        <section id="beranda" aria-labelledby="hero-title">
            <div className="relative isolate">
                <Photo
                    image={hero.image}
                    sizes="100vw"
                    priority
                    className="absolute inset-0 -z-10 rounded-none"
                    imgClassName="object-[50%_35%]"
                />
                {/* Lapisan hijau tua rata supaya teks putih selalu terbaca. */}
                <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-forest/75"
                />

                <Container className="flex min-h-[26rem] flex-col justify-center gap-5 pt-14 pb-28 sm:min-h-[30rem] sm:pb-32 lg:min-h-[32rem]">
                    <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-sprout uppercase">
                        {hero.eyebrow}
                    </p>
                    <h1
                        id="hero-title"
                        className="max-w-[40rem] font-display text-[clamp(2rem,4.4vw,3rem)] leading-[1.12] font-bold tracking-[-0.01em] text-balance text-white"
                    >
                        {hero.title}
                    </h1>
                    <p className="max-w-[36rem] text-[1.0625rem] leading-[1.65] text-white/90 sm:text-[1.125rem]">
                        {hero.description}
                    </p>
                </Container>

                <p className="absolute top-3 right-4 text-[0.75rem] text-white/75 sm:right-6">
                    Foto: Kantor Desa Marga Mulya · {credit.author},{' '}
                    {credit.license}
                </p>
            </div>

            <Container className="relative z-10 -mt-16 sm:-mt-20">
                <ul className="grid gap-3 sm:grid-cols-3 sm:gap-4">
                    {hero.quickLinks.map((link) => {
                        const Icon = icons[link.id as keyof typeof icons];

                        return (
                            <li key={link.id}>
                                <AppLink
                                    href={link.href}
                                    className="group flex h-full items-center gap-4 rounded-lg border border-stone bg-white p-5 no-underline shadow-[0_6px_20px_-12px_rgba(18,62,44,0.35)] transition-colors duration-200 hover:border-forest"
                                >
                                    <span className="grid size-11 shrink-0 place-items-center rounded-md bg-mint text-forest">
                                        <Icon
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <span className="flex min-w-0 flex-col gap-0.5">
                                        <span className="inline-flex items-center gap-1 text-[1.0625rem] font-semibold text-forest">
                                            {link.label}
                                            <ArrowRight
                                                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <span className="mm-muted text-[0.875rem] leading-snug text-ink-muted">
                                            {link.description}
                                        </span>
                                    </span>
                                </AppLink>
                            </li>
                        );
                    })}
                </ul>
            </Container>
        </section>
    );
}
