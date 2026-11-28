import { pisahAgenda } from '@/lib/agenda';
import { usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { Photo } from './photo';
import { AppLink, Container, Reveal, SampleBadge } from './primitives';
import { CoastOrnament } from './ornaments';

const short = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
});
const weekday = new Intl.DateTimeFormat('id-ID', { weekday: 'long' });

function ColumnHeader({
    id,
    title,
    href,
    linkLabel,
    badge,
}: {
    id: string;
    title: string;
    href: string;
    linkLabel: string;
    badge?: boolean;
}) {
    return (
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-stone pb-4">
            <h2
                id={id}
                className="flex items-center gap-3 font-display text-[1.5rem] font-bold text-navy"
            >
                {title}
                {badge && <SampleBadge className="py-1" />}
            </h2>
            <AppLink
                href={href}
                className="inline-flex min-h-10 items-center gap-1.5 text-[0.9375rem] font-semibold text-navy underline decoration-[1.5px] underline-offset-4 hover:text-steel"
            >
                {linkLabel}
                <ArrowRight className="size-4" aria-hidden="true" />
            </AppLink>
        </div>
    );
}

/** Berita terbaru dan agenda terdekat, berdampingan di Beranda. */
export function HomeUpdates() {
    const { berita: news, agenda } = usePage().props;
    const upcoming = pisahAgenda(agenda).mendatang.slice(0, 3);
    const [utama, ...lain] = news.slice(0, 3);
    const [terdekat, ...berikutnya] = upcoming;
    const bulan = new Intl.DateTimeFormat('id-ID', { month: 'short' });

    return (
        <section
            aria-label="Informasi terkini"
            className="relative overflow-hidden pt-4 pb-16 sm:pb-20"
        >
            <CoastOrnament shape={6} corner="bottom-left" />
            <Container className="relative grid gap-14 lg:grid-cols-12 lg:gap-x-12">
                <Reveal as="div" className="lg:col-span-8">
                    <ColumnHeader
                        id="berita-terbaru"
                        title="Berita terbaru"
                        href="/informasi-desa"
                        linkLabel="Semua berita"
                    />
                    {!utama && (
                        <p className="mm-muted border-b border-stone py-5 text-[1rem] text-ink-muted">
                            Belum ada berita.
                        </p>
                    )}
                    {utama && (
                        <article className="mt-6 grid gap-5 sm:grid-cols-12 sm:gap-x-7">
                            <Photo
                                image={utama.image}
                                sizes="(min-width: 1024px) 34vw, 100vw"
                                className="aspect-[3/2] rounded-lg sm:col-span-7"
                            />
                            <div className="flex flex-col gap-3 sm:col-span-5">
                                <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem]">
                                    <span className="font-semibold text-steel">
                                        {utama.date}
                                    </span>
                                    <span className="rounded-[4px] bg-tint px-2 py-0.5 font-semibold text-navy">
                                        {utama.category}
                                    </span>
                                </p>
                                <h3 className="font-display text-[1.375rem] leading-snug font-bold text-navy sm:text-[1.5rem]">
                                    <AppLink
                                        href="/informasi-desa"
                                        className="no-underline hover:underline hover:underline-offset-4"
                                    >
                                        {utama.title}
                                    </AppLink>
                                </h3>
                                <p className="mm-muted text-[0.9375rem] leading-[1.6] text-ink-muted">
                                    {utama.excerpt}
                                </p>
                            </div>
                        </article>
                    )}
                    {lain.length > 0 && (
                        <ul className="mt-8 grid gap-x-7 gap-y-6 border-t border-stone pt-6 sm:grid-cols-2">
                            {lain.map((item) => (
                                <li
                                    key={item.id}
                                    className="grid grid-cols-[6rem_1fr] gap-4"
                                >
                                    <Photo
                                        image={item.image}
                                        sizes="6rem"
                                        className="aspect-square rounded-md"
                                    />
                                    <div className="flex flex-col gap-1">
                                        <p className="text-[0.8125rem] font-semibold text-steel">
                                            {item.date}
                                        </p>
                                        <h3 className="font-display text-[1.0625rem] leading-snug font-bold text-navy">
                                            <AppLink
                                                href="/informasi-desa"
                                                className="no-underline hover:underline hover:underline-offset-4"
                                            >
                                                {item.title}
                                            </AppLink>
                                        </h3>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </Reveal>

                <Reveal as="div" delay={100} className="lg:col-span-4">
                    <ColumnHeader
                        id="agenda-terdekat"
                        title="Agenda terdekat"
                        href="/informasi-desa?tab=agenda"
                        linkLabel="Semua agenda"
                        badge={upcoming.some((item) => item.isSample)}
                    />
                    {!terdekat && (
                        <p className="mm-muted border-b border-stone py-5 text-[1rem] text-ink-muted">
                            Belum ada agenda.
                        </p>
                    )}
                    {terdekat && (
                        <div className="mm-dark mt-6 flex gap-5 rounded-lg bg-navy p-5 text-white">
                            <time
                                dateTime={terdekat.date}
                                className="flex w-16 shrink-0 flex-col items-center self-start border-r border-white/30 pr-5"
                            >
                                <span className="font-display text-[2.25rem] leading-none font-bold tabular-nums">
                                    {new Date(
                                        `${terdekat.date}T12:00:00`,
                                    ).getDate()}
                                </span>
                                <span className="mt-1 text-[0.8125rem] font-semibold tracking-[0.1em] text-sand uppercase">
                                    {bulan.format(
                                        new Date(`${terdekat.date}T12:00:00`),
                                    )}
                                </span>
                            </time>
                            <div className="flex flex-col gap-1">
                                <p className="text-[0.75rem] font-semibold tracking-[0.12em] text-sand uppercase">
                                    Berikutnya
                                </p>
                                <p className="font-display text-[1.125rem] leading-snug font-bold">
                                    {terdekat.title}
                                </p>
                                <p className="text-[0.875rem] text-sky">
                                    <span className="capitalize">
                                        {weekday.format(
                                            new Date(
                                                `${terdekat.date}T12:00:00`,
                                            ),
                                        )}
                                    </span>
                                    {terdekat.time && `, ${terdekat.time}`} ·{' '}
                                    {terdekat.place}
                                </p>
                            </div>
                        </div>
                    )}
                    <ul>
                        {berikutnya.map((item) => {
                            const date = new Date(`${item.date}T12:00:00`);

                            return (
                                <li
                                    key={item.id}
                                    className="flex gap-4 border-b border-stone py-4"
                                >
                                    <time
                                        dateTime={item.date}
                                        className="w-16 shrink-0 self-start rounded-md border border-stone bg-white py-1.5 text-center font-display text-[0.9375rem] leading-tight font-bold text-navy"
                                    >
                                        {short.format(date)}
                                    </time>
                                    <div className="flex flex-col gap-1">
                                        <p className="text-[1rem] font-semibold text-navy">
                                            {item.title}
                                        </p>
                                        <p className="mm-muted text-[0.8125rem] text-ink-muted">
                                            <span className="capitalize">
                                                {weekday.format(date)}
                                            </span>
                                            {item.time && `, ${item.time}`} ·{' '}
                                            {item.place}
                                        </p>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </Reveal>
            </Container>
        </section>
    );
}
