import {
    ArrowRight,
    CalendarDays,
    Megaphone,
    MessageSquare,
} from 'lucide-react';
import { hero } from '@/data/homepage';
import { Photo, PhotoCredit } from './photo';
import { AppLink, Container, Eyebrow } from './primitives';

const icons = {
    pengumuman: Megaphone,
    agenda: CalendarDays,
    aspirasi: MessageSquare,
} as const;

/** Pembuka Beranda: sapaan dan tautan layanan di kiri, foto kantor desa di kanan. */
export function Hero() {
    return (
        <section
            id="beranda"
            aria-labelledby="hero-title"
            className="pt-12 pb-14 sm:pt-16 sm:pb-16"
        >
            <Container className="grid items-center gap-12 lg:grid-cols-12 lg:gap-x-12">
                <div className="flex flex-col gap-6 lg:col-span-6">
                    <Eyebrow>{hero.eyebrow}</Eyebrow>
                    <h1
                        id="hero-title"
                        className="font-display text-[clamp(2rem,3.8vw,2.75rem)] leading-[1.12] font-bold tracking-[-0.01em] text-balance text-forest"
                    >
                        {hero.title}
                    </h1>
                    <p className="mm-muted max-w-[34rem] text-[1.0625rem] leading-[1.65] text-ink-muted sm:text-[1.125rem]">
                        {hero.description}
                    </p>

                    <nav aria-label="Layanan cepat" className="mt-2">
                        <ul className="flex flex-col divide-y divide-stone border-y border-stone">
                            {hero.quickLinks.map((link) => {
                                const Icon =
                                    icons[link.id as keyof typeof icons];

                                return (
                                    <li key={link.id}>
                                        <AppLink
                                            href={link.href}
                                            className="group flex min-h-16 items-center gap-4 py-3 no-underline"
                                        >
                                            <Icon
                                                className="size-5 shrink-0 text-moss"
                                                aria-hidden="true"
                                            />
                                            <span className="flex flex-1 flex-col sm:flex-row sm:items-baseline sm:gap-3">
                                                <span className="text-[1.0625rem] font-semibold text-forest group-hover:underline group-hover:underline-offset-4">
                                                    {link.label}
                                                </span>
                                                <span className="mm-muted text-[0.875rem] text-ink-muted">
                                                    {link.description}
                                                </span>
                                            </span>
                                            <ArrowRight
                                                className="size-5 shrink-0 text-forest transition-transform duration-200 group-hover:translate-x-1"
                                                aria-hidden="true"
                                            />
                                        </AppLink>
                                    </li>
                                );
                            })}
                        </ul>
                    </nav>
                </div>

                <figure className="lg:col-span-6">
                    <div className="relative pr-4 pb-4 sm:pr-5 sm:pb-5">
                        <span
                            aria-hidden="true"
                            className="absolute top-4 left-4 -z-0 h-[calc(100%-1rem)] w-[calc(100%-1rem)] rounded-lg bg-mint sm:top-5 sm:left-5 sm:h-[calc(100%-1.25rem)] sm:w-[calc(100%-1.25rem)]"
                        />
                        <Photo
                            image={hero.image}
                            sizes="(min-width: 1024px) 45vw, 100vw"
                            priority
                            className="aspect-[4/3] rounded-lg border border-stone"
                        />
                    </div>
                    <figcaption className="mt-3 flex flex-col gap-0.5">
                        <span className="text-[0.875rem] font-medium text-ink">
                            Kantor Desa Marga Mulya, Jl. Raya Tanjung Kait
                        </span>
                        <PhotoCredit image={hero.image} />
                    </figcaption>
                </figure>
            </Container>
        </section>
    );
}
