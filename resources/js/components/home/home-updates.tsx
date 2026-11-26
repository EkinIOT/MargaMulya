import { pisahAgenda } from '@/lib/agenda';
import { usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { Photo } from './photo';
import { AppLink, Container, Reveal, SampleBadge } from './primitives';
import { DotGrid, PlusMarks } from './ornaments';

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

    return (
        <section
            aria-label="Informasi terkini"
            className="relative overflow-hidden pb-16 sm:pb-20"
        >
            <DotGrid className="top-auto bottom-0" />
            <PlusMarks />
            <Container className="relative grid gap-12 lg:grid-cols-12 lg:gap-x-0">
                <Reveal as="div" className="lg:col-span-7 lg:pr-8">
                    <ColumnHeader
                        id="berita-terbaru"
                        title="Berita terbaru"
                        href="/informasi-desa"
                        linkLabel="Semua berita"
                    />
                    {news.length === 0 && (
                        <p className="mm-muted border-b border-stone py-5 text-[1rem] text-ink-muted">
                            Belum ada berita.
                        </p>
                    )}
                    <ul>
                        {news.slice(0, 3).map((item) => (
                            <li
                                key={item.id}
                                className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-stone py-5 sm:grid-cols-[9rem_1fr] sm:gap-5"
                            >
                                <Photo
                                    image={item.image}
                                    sizes="9rem"
                                    className="aspect-[4/3] rounded-md"
                                />
                                <div className="flex flex-col gap-1.5">
                                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8125rem]">
                                        <span className="font-semibold text-steel">
                                            {item.date}
                                        </span>
                                        <span className="rounded-[4px] bg-tint px-2 py-0.5 font-semibold text-navy">
                                            {item.category}
                                        </span>
                                    </p>
                                    <h3 className="font-display text-[1.0625rem] leading-snug font-bold text-navy sm:text-[1.1875rem]">
                                        <AppLink
                                            href="/informasi-desa"
                                            className="no-underline hover:underline hover:underline-offset-4"
                                        >
                                            {item.title}
                                        </AppLink>
                                    </h3>
                                    <p className="mm-muted hidden text-[0.9375rem] leading-[1.55] text-ink-muted sm:block">
                                        {item.excerpt}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </Reveal>

                <Reveal
                    as="div"
                    delay={100}
                    className="border-t-2 border-navy pt-10 lg:col-span-5 lg:border-t-0 lg:border-l lg:border-sky lg:pt-0 lg:pl-8"
                >
                    <ColumnHeader
                        id="agenda-terdekat"
                        title="Agenda terdekat"
                        href="/informasi-desa?tab=agenda"
                        linkLabel="Semua agenda"
                        badge={upcoming.some((item) => item.isSample)}
                    />
                    {upcoming.length === 0 && (
                        <p className="mm-muted border-b border-stone py-5 text-[1rem] text-ink-muted">
                            Belum ada agenda.
                        </p>
                    )}
                    <ul>
                        {upcoming.map((item) => {
                            const date = new Date(`${item.date}T12:00:00`);

                            return (
                                <li
                                    key={item.id}
                                    className="flex gap-4 border-b border-stone py-5"
                                >
                                    <time
                                        dateTime={item.date}
                                        className="w-16 shrink-0 self-start rounded-md border border-stone bg-white py-2 text-center font-display text-[0.9375rem] leading-tight font-bold text-navy"
                                    >
                                        {short.format(date)}
                                    </time>
                                    <div className="flex flex-col gap-1">
                                        <p className="text-[1.0625rem] font-semibold text-navy">
                                            {item.title}
                                        </p>
                                        <p className="mm-muted text-[0.875rem] text-ink-muted">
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
