import { usePage } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarDays,
    Clock,
    MapPin,
    Newspaper,
} from 'lucide-react';
import { useRef, useState } from 'react';
import type { NewsItem } from '@/data/homepage';
import { pisahAgenda } from '@/lib/agenda';
import { cn } from '@/lib/utils';
import { NewsDialog } from './latest-news';
import { ArusTengah, CoastOrnament } from './ornaments';
import { Photo } from './photo';
import { AppLink, Container, Reveal, SampleBadge } from './primitives';

const BANYAK_BERITA = 6;
const BANYAK_AGENDA = 5;
const bulan = new Intl.DateTimeFormat('id-ID', { month: 'short' });
const hari = new Intl.DateTimeFormat('id-ID', { weekday: 'long' });

function Judul({
    id,
    icon: Icon,
    title,
    href,
    linkLabel,
    badge,
}: {
    id: string;
    icon: typeof Newspaper;
    title: string;
    href: string;
    linkLabel: string;
    badge?: boolean;
}) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h2
                id={id}
                className="flex items-center gap-3 font-display text-[1.5rem] font-bold text-navy"
            >
                <span className="grid size-9 place-items-center rounded-md bg-terra-soft text-terra-deep">
                    <Icon className="size-5" aria-hidden="true" />
                </span>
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

function KartuBerita({
    item,
    onBuka,
}: {
    item: NewsItem;
    onBuka: (item: NewsItem) => void;
}) {
    return (
        <article className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-stone bg-white transition-colors duration-200 hover:border-navy">
            <div className="relative">
                <Photo
                    image={item.image}
                    sizes="(min-width: 1280px) 20rem, (min-width: 640px) 50vw, 100vw"
                    zoom
                    className="aspect-[16/10]"
                />
                <span className="absolute top-2.5 left-2.5 rounded-none bg-terra px-2 py-1 text-[0.6875rem] font-semibold tracking-[0.08em] text-white uppercase">
                    {item.category}
                </span>
            </div>
            <div className="flex flex-1 flex-col gap-2 p-4">
                <h3 className="line-clamp-3 font-display text-[1.0625rem] leading-snug font-bold text-navy">
                    <button
                        type="button"
                        onClick={() => onBuka(item)}
                        aria-haspopup="dialog"
                        className="text-left before:absolute before:inset-0 before:content-[''] hover:underline hover:underline-offset-4"
                    >
                        {item.title}
                    </button>
                </h3>
                <p className="flex items-center gap-1.5 text-[0.8125rem] font-semibold text-steel">
                    <CalendarDays className="size-3.5" aria-hidden="true" />
                    <time>{item.date}</time>
                </p>
                <p className="mm-muted line-clamp-3 text-[0.875rem] leading-[1.55] text-ink-muted">
                    {item.excerpt}
                </p>
            </div>
        </article>
    );
}

/** Berita terbaru (grid kartu dengan saringan kategori) dan agenda desa (daftar ringkas), berdampingan di Beranda. */
export function HomeUpdates() {
    const { berita: news, agenda } = usePage().props;
    const kategori = [
        'Semua',
        ...Array.from(new Set(news.map((n) => n.category))),
    ];
    const [dipilih, setDipilih] = useState('Semua');
    const [dibuka, setDibuka] = useState<NewsItem | null>(null);
    const pemicu = useRef<HTMLElement | null>(null);

    const tampil = news
        .filter((n) => dipilih === 'Semua' || n.category === dipilih)
        .slice(0, BANYAK_BERITA);
    const mendatang = pisahAgenda(agenda).mendatang.slice(0, BANYAK_AGENDA);

    const buka = (item: NewsItem) => {
        pemicu.current = document.activeElement as HTMLElement | null;
        setDibuka(item);
    };

    return (
        <section
            aria-label="Informasi terkini"
            className="relative overflow-hidden pt-4 pb-10 sm:pb-14"
        >
            <CoastOrnament shape={6} corner="bottom-left" anchor="middle" />
            <ArusTengah variant={1} />
            <Container className="relative grid gap-14 lg:grid-cols-12 lg:gap-x-10">
                <Reveal as="div" className="flex flex-col gap-5 lg:col-span-8">
                    <Judul
                        id="berita-terbaru"
                        icon={Newspaper}
                        title="Berita Terbaru"
                        href="/informasi-desa"
                        linkLabel="Lihat semua berita"
                    />

                    {kategori.length > 2 && (
                        <div
                            role="group"
                            aria-label="Saring berita menurut kategori"
                            className="flex flex-wrap gap-2"
                        >
                            {kategori.map((nama) => (
                                <button
                                    key={nama}
                                    type="button"
                                    aria-pressed={nama === dipilih}
                                    onClick={() => setDipilih(nama)}
                                    className={cn(
                                        'min-h-10 rounded-none border-[1.5px] px-4 text-[0.875rem] transition-colors duration-200',
                                        nama === dipilih
                                            ? 'border-navy bg-navy font-semibold text-white'
                                            : 'border-stone bg-white font-medium text-ink hover:border-navy',
                                    )}
                                >
                                    {nama}
                                </button>
                            ))}
                        </div>
                    )}

                    {tampil.length === 0 ? (
                        <p className="mm-muted rounded-lg border border-dashed border-stone p-6 text-[1rem] text-ink-muted">
                            Belum ada berita.
                        </p>
                    ) : (
                        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                            {tampil.map((item) => (
                                <li key={item.id}>
                                    <KartuBerita item={item} onBuka={buka} />
                                </li>
                            ))}
                        </ul>
                    )}
                </Reveal>

                <Reveal
                    as="div"
                    delay={100}
                    className="flex flex-col gap-5 lg:col-span-4"
                >
                    <Judul
                        id="agenda-desa"
                        icon={CalendarDays}
                        title="Agenda Desa"
                        href="/informasi-desa?tab=agenda"
                        linkLabel="Lihat semua agenda"
                        badge={mendatang.some((a) => a.isSample)}
                    />
                    {mendatang.length === 0 ? (
                        <p className="mm-muted rounded-lg border border-dashed border-stone p-6 text-[1rem] text-ink-muted">
                            Belum ada agenda mendatang.
                        </p>
                    ) : (
                        <ul className="grid gap-3">
                            {mendatang.map((item, i) => {
                                const tanggal = new Date(
                                    `${item.date}T12:00:00`,
                                );

                                return (
                                    <li
                                        key={item.id}
                                        className="flex gap-4 rounded-lg border border-stone bg-white p-3.5"
                                    >
                                        <time
                                            dateTime={item.date}
                                            className={cn(
                                                'flex w-14 shrink-0 flex-col items-center justify-center self-start rounded-md py-2 text-center',
                                                i === 0
                                                    ? 'bg-terra text-white'
                                                    : 'bg-tint text-navy',
                                            )}
                                        >
                                            <span className="font-display text-[1.5rem] leading-none font-bold tabular-nums">
                                                {tanggal.getDate()}
                                            </span>
                                            <span
                                                className={cn(
                                                    'mt-1 text-[0.6875rem] font-semibold tracking-[0.08em] uppercase',
                                                    i === 0
                                                        ? 'text-white/90'
                                                        : 'text-steel',
                                                )}
                                            >
                                                {bulan.format(tanggal)}
                                            </span>
                                        </time>
                                        <div className="flex min-w-0 flex-col gap-1">
                                            <p className="flex flex-wrap items-center gap-2">
                                                {i === 0 && (
                                                    <span className="rounded-none bg-terra px-1.5 py-0.5 text-[0.6875rem] font-semibold text-white">
                                                        Berikutnya
                                                    </span>
                                                )}
                                                <span className="rounded-none bg-wash px-1.5 py-0.5 text-[0.6875rem] font-semibold text-navy">
                                                    {item.category}
                                                </span>
                                            </p>
                                            <p className="font-display text-[1rem] leading-snug font-bold text-navy">
                                                {item.title}
                                            </p>
                                            <p className="mm-muted flex items-start gap-1.5 text-[0.8125rem] text-ink-muted">
                                                <Clock
                                                    className="mt-0.5 size-3.5 shrink-0"
                                                    aria-hidden="true"
                                                />
                                                <span>
                                                    <span className="capitalize">
                                                        {hari.format(tanggal)}
                                                    </span>
                                                    {item.time &&
                                                        `, ${item.time}`}
                                                </span>
                                            </p>
                                            <p className="mm-muted flex items-start gap-1.5 text-[0.8125rem] text-ink-muted">
                                                <MapPin
                                                    className="mt-0.5 size-3.5 shrink-0"
                                                    aria-hidden="true"
                                                />
                                                {item.place}
                                            </p>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </Reveal>
            </Container>

            <NewsDialog
                item={dibuka}
                onClose={() => setDibuka(null)}
                returnFocus={() => pemicu.current?.focus()}
            />
        </section>
    );
}
