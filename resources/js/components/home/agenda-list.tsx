import { usePage } from '@inertiajs/react';
import { CalendarPlus, Clock, MapPin } from 'lucide-react';
import type { AgendaItem } from '@/data/homepage';
import { pisahAgenda, tautanKalender } from '@/lib/agenda';
import { cn } from '@/lib/utils';
import { Photo, PhotoCredit } from './photo';
import { Container, Reveal, SampleBadge } from './primitives';

const day = new Intl.DateTimeFormat('id-ID', { day: 'numeric' });
const month = new Intl.DateTimeFormat('id-ID', { month: 'short' });
const weekday = new Intl.DateTimeFormat('id-ID', { weekday: 'long' });
const full = new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' });
const year = new Intl.DateTimeFormat('id-ID', { year: 'numeric' });

// Tengah hari supaya tanggal tidak bergeser karena zona waktu.
const tanggal = (iso: string) => new Date(`${iso}T12:00:00`);

function Label({ item }: { item: AgendaItem }) {
    return (
        <>
            <span className="rounded-[4px] bg-tint px-2 py-1 text-[0.75rem] font-semibold text-navy">
                {item.category}
            </span>
            {item.greenTrail && (
                <span className="rounded-[4px] border border-navy px-2 py-1 text-[0.75rem] font-semibold text-navy">
                    Jejak Hijau
                </span>
            )}
            {item.isSample && <SampleBadge className="py-1" />}
        </>
    );
}

function WaktuTempat({ item }: { item: AgendaItem }) {
    return (
        <ul className="mm-muted flex flex-col gap-1 text-[1rem] text-ink-muted sm:flex-row sm:flex-wrap sm:gap-x-6">
            {item.time && (
                <li className="inline-flex items-center gap-2">
                    <Clock className="size-4 text-steel" aria-hidden="true" />
                    {item.time}
                </li>
            )}
            <li className="inline-flex items-center gap-2">
                <MapPin className="size-4 text-steel" aria-hidden="true" />
                {item.place}
            </li>
        </ul>
    );
}

function TombolKalender({ item }: { item: AgendaItem }) {
    return (
        <a
            href={tautanKalender(item)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 self-start rounded-lg border-[1.5px] border-navy px-4 text-[0.9375rem] font-semibold text-navy no-underline transition-colors hover:bg-navy hover:text-white"
        >
            <CalendarPlus className="size-4" aria-hidden="true" />
            Tambah ke kalender
            <span className="sr-only">: {item.title} (membuka tab baru)</span>
        </a>
    );
}

/** Agenda terdekat: blok tanggal besar berlatar navy, dibuat sebagai fokus halaman. */
function Berikutnya({ item }: { item: AgendaItem }) {
    const date = tanggal(item.date);

    return (
        <Reveal
            as="div"
            className="grid overflow-hidden rounded-xl border border-navy sm:grid-cols-[11rem_1fr]"
        >
            <time
                dateTime={item.date}
                aria-label={full.format(date)}
                className="mm-dark flex flex-row items-baseline justify-center gap-3 bg-navy px-5 py-5 text-white sm:flex-col sm:items-center sm:justify-center sm:gap-0 sm:py-8"
            >
                <span className="text-[0.875rem] font-semibold tracking-[0.12em] text-sand uppercase">
                    {month.format(date).replace('.', '')}
                </span>
                <span className="font-display text-[3.5rem] leading-none font-bold sm:text-[5rem]">
                    {day.format(date)}
                </span>
                <span className="text-[0.875rem] font-semibold text-mist capitalize">
                    {weekday.format(date)}
                </span>
            </time>
            <article className="flex flex-col gap-3 bg-white p-5 sm:p-8">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <span className="text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                        Agenda terdekat
                    </span>
                    <Label item={item} />
                </p>
                <h3 className="font-display text-[clamp(1.5rem,3vw,2rem)] leading-snug font-bold text-navy">
                    {item.title}
                </h3>
                <WaktuTempat item={item} />
                <div className="pt-2">
                    <TombolKalender item={item} />
                </div>
            </article>
        </Reveal>
    );
}

/** Agenda mendatang berikutnya: baris tenang dengan tanggal di kiri. */
function Mendatang({ item }: { item: AgendaItem }) {
    const date = tanggal(item.date);

    return (
        <Reveal
            as="li"
            className="grid grid-cols-[4.5rem_1fr] gap-5 border-b border-stone py-6 sm:grid-cols-[5.5rem_1fr] sm:gap-8"
        >
            <time
                dateTime={item.date}
                aria-label={full.format(date)}
                className="flex flex-col items-center justify-center self-start rounded-lg border border-stone bg-white py-3 text-navy"
            >
                <span className="text-[0.75rem] font-semibold tracking-[0.08em] uppercase">
                    {month.format(date).replace('.', '')}
                </span>
                <span className="font-display text-[2rem] leading-none font-bold">
                    {day.format(date)}
                </span>
            </time>
            <article className="flex flex-col gap-2">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <span className="text-[0.875rem] font-semibold text-steel capitalize">
                        {weekday.format(date)}
                    </span>
                    <Label item={item} />
                </p>
                <h3 className="font-display text-[1.375rem] leading-snug font-bold text-navy">
                    {item.title}
                </h3>
                <WaktuTempat item={item} />
                <TombolKalender item={item} />
            </article>
        </Reveal>
    );
}

/** Arsip: baris ringkas, foto dokumentasi kecil di kanan bila ada. */
function Arsip({ item }: { item: AgendaItem }) {
    const date = tanggal(item.date);

    return (
        <Reveal
            as="li"
            className="grid gap-x-6 gap-y-3 border-b border-stone py-5 sm:grid-cols-[6.5rem_1fr_auto]"
        >
            <time
                dateTime={item.date}
                aria-label={full.format(date)}
                className="text-[0.9375rem] font-semibold text-steel sm:pt-0.5"
            >
                {day.format(date)} {month.format(date).replace('.', '')}
            </time>
            <article className="flex min-w-0 flex-col gap-1.5">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <Label item={item} />
                </p>
                <h4 className="font-display text-[1.125rem] leading-snug font-bold text-navy">
                    {item.title}
                </h4>
                <p className="mm-muted inline-flex items-center gap-2 text-[0.9375rem] text-ink-muted">
                    <MapPin className="size-4 text-steel" aria-hidden="true" />
                    {item.place}
                </p>
                {(item.result || item.seedlings) && (
                    <p className="text-[0.9375rem] leading-relaxed text-ink">
                        {item.seedlings
                            ? `${item.seedlings.toLocaleString('id-ID')} bibit ditanam. `
                            : ''}
                        {item.result}
                    </p>
                )}
                {item.source && (
                    <p className="mm-muted text-[0.8125rem] text-ink-muted">
                        Sumber: {item.source}
                    </p>
                )}
            </article>
            {item.image && (
                <figure className="group w-full sm:w-44">
                    <Photo
                        image={item.image}
                        sizes="(min-width: 640px) 11rem, 100vw"
                        zoom
                        className="aspect-[4/3] rounded-lg"
                    />
                    <figcaption>
                        <PhotoCredit image={item.image} className="mt-1.5" />
                    </figcaption>
                </figure>
            )}
        </Reveal>
    );
}

/** Agenda: yang terdekat jadi fokus, lalu daftar mendatang, lalu arsip ringkas per tahun. */
export function AgendaList() {
    const { agenda } = usePage().props;
    const { mendatang, lalu } = pisahAgenda(agenda);
    const [terdekat, ...lainnya] = mendatang;

    const tahun = Array.from(
        new Set(lalu.map((item) => year.format(tanggal(item.date)))),
    );

    return (
        <section aria-label="Daftar agenda" className="pb-16 sm:pb-20">
            <Container className="flex max-w-[60rem] flex-col gap-14">
                <div>
                    <h2 className="mb-5 font-display text-[1.5rem] font-bold text-navy">
                        Akan datang
                    </h2>
                    {terdekat ? (
                        <>
                            <Berikutnya item={terdekat} />
                            {lainnya.length > 0 && (
                                <ol className="mt-4 flex flex-col">
                                    {lainnya.map((item) => (
                                        <Mendatang key={item.id} item={item} />
                                    ))}
                                </ol>
                            )}
                        </>
                    ) : (
                        <p className="mm-muted border-t border-stone pt-6 text-[1.0625rem] text-ink-muted">
                            Belum ada agenda. Jadwal kegiatan dari Pemerintah
                            Desa akan tampil di sini.
                        </p>
                    )}
                </div>

                {lalu.length > 0 && (
                    <div
                        className={cn(
                            'rounded-xl bg-wash px-5 py-8 sm:px-8',
                            mendatang.length === 0 && 'mt-0',
                        )}
                    >
                        <h2 className="font-display text-[1.5rem] font-bold text-navy">
                            Arsip kegiatan
                        </h2>
                        <p className="mm-muted mt-1 text-[1rem] text-ink-muted">
                            Kegiatan yang sudah berlangsung, beserta
                            dokumentasinya.
                        </p>
                        {tahun.map((th) => (
                            <div key={th} className="mt-6">
                                <h3 className="border-b border-navy pb-2 text-[0.9375rem] font-bold text-navy">
                                    {th}
                                </h3>
                                <ol className="flex flex-col">
                                    {lalu
                                        .filter(
                                            (item) =>
                                                year.format(
                                                    tanggal(item.date),
                                                ) === th,
                                        )
                                        .map((item) => (
                                            <Arsip key={item.id} item={item} />
                                        ))}
                                </ol>
                            </div>
                        ))}
                    </div>
                )}
            </Container>
        </section>
    );
}
