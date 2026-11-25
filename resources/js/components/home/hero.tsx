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

export function Hero() {
    return (
        <section
            id="beranda"
            aria-labelledby="hero-title"
            className="pt-10 pb-14 sm:pt-14 sm:pb-16"
        >
            <Container className="grid items-center gap-10 lg:grid-cols-12 lg:gap-x-10">
                <div className="flex flex-col gap-6 lg:col-span-6">
                    <Eyebrow>{hero.eyebrow}</Eyebrow>
                    <h1
                        id="hero-title"
                        className="font-display text-[clamp(2.25rem,4.6vw,3.25rem)] leading-[1.1] font-extrabold tracking-[-0.02em] text-balance text-forest"
                    >
                        {hero.title}
                    </h1>
                    <p className="mm-muted max-w-[34rem] text-[1.0625rem] leading-[1.65] text-ink-muted sm:text-[1.125rem]">
                        {hero.description}
                    </p>

                    <ul className="mt-2 grid gap-3 sm:grid-cols-3">
                        {hero.quickLinks.map((link) => {
                            const Icon = icons[link.id as keyof typeof icons];

                            return (
                                <li key={link.id}>
                                    <AppLink
                                        href={link.href}
                                        className="group flex h-full items-center gap-4 rounded-lg border border-stone bg-white p-4 no-underline transition-colors duration-200 hover:border-forest sm:flex-col sm:items-start sm:gap-3"
                                    >
                                        <Icon
                                            className="size-5 shrink-0 text-moss"
                                            aria-hidden="true"
                                        />
                                        <span className="flex flex-col gap-0.5">
                                            <span className="inline-flex items-center gap-1 text-[1rem] font-semibold text-forest">
                                                {link.label}
                                                <ArrowRight
                                                    className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <span className="mm-muted text-[0.8125rem] leading-snug text-ink-muted">
                                                {link.description}
                                            </span>
                                        </span>
                                    </AppLink>
                                </li>
                            );
                        })}
                    </ul>
                </div>

                <figure className="lg:col-span-6">
                    <Photo
                        image={hero.image}
                        sizes="(min-width: 1024px) 45vw, 100vw"
                        priority
                        className="aspect-[4/3] rounded-lg"
                    />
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
