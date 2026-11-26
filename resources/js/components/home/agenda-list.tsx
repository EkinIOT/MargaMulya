import { usePage } from '@inertiajs/react';
import { Clock, MapPin } from 'lucide-react';
import type { AgendaItem } from '@/data/homepage';
import { pisahAgenda } from '@/lib/agenda';
import { Photo, PhotoCredit } from './photo';
import { Container, Reveal, SampleBadge } from './primitives';

const day = new Intl.DateTimeFormat('id-ID', { day: 'numeric' });
const month = new Intl.DateTimeFormat('id-ID', { month: 'short' });
const weekday = new Intl.DateTimeFormat('id-ID', { weekday: 'long' });
const full = new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' });
const year = new Intl.DateTimeFormat('id-ID', { year: 'numeric' });

function Kegiatan({ item, arsip }: { item: AgendaItem; arsip?: boolean }) {
    // Tengah hari supaya tanggal tidak bergeser karena zona waktu.
    const date = new Date(`${item.date}T12:00:00`);

    return (
        <Reveal
            as="li"
            className="grid grid-cols-[4.5rem_1fr] gap-5 border-b border-stone py-7 first:pt-2 sm:grid-cols-[5.5rem_1fr] sm:gap-8"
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
                {arsip && (
                    <span className="mt-1 text-[0.75rem] font-semibold text-steel">
                        {year.format(date)}
                    </span>
                )}
            </time>
            <article className="flex flex-col gap-2">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <span className="text-[0.875rem] font-semibold text-steel capitalize">
                        {weekday.format(date)}
                    </span>
                    <span className="rounded-[4px] bg-tint px-2 py-1 text-[0.75rem] font-semibold text-navy">
                        {item.category}
                    </span>
                    {item.greenTrail && (
                        <span className="rounded-[4px] border border-navy px-2 py-1 text-[0.75rem] font-semibold text-navy">
                            Jejak Hijau
                        </span>
                    )}
                    {item.isSample && <SampleBadge className="py-1" />}
                </p>
                <h3 className="font-display text-[clamp(1.25rem,2.4vw,1.5rem)] leading-snug font-bold text-navy">
                    {item.title}
                </h3>
                <ul className="mm-muted flex flex-col gap-1 text-[1rem] text-ink-muted sm:flex-row sm:gap-6">
                    {item.time && (
                        <li className="inline-flex items-center gap-2">
                            <Clock
                                className="size-4 text-steel"
                                aria-hidden="true"
                            />
                            {item.time}
                        </li>
                    )}
                    <li className="inline-flex items-center gap-2">
                        <MapPin
                            className="size-4 text-steel"
                            aria-hidden="true"
                        />
                        {item.place}
                    </li>
                </ul>
                {arsip && (item.result || item.seedlings) && (
                    <p className="text-[1rem] leading-relaxed text-ink">
                        {item.seedlings
                            ? `${item.seedlings.toLocaleString('id-ID')} bibit ditanam. `
                            : ''}
                        {item.result}
                    </p>
                )}
                {arsip && item.image && (
                    <figure className="group mt-2 max-w-[28rem]">
                        <Photo
                            image={item.image}
                            sizes="(min-width: 640px) 28rem, 100vw"
                            zoom
                            className="aspect-[4/3] rounded-lg"
                        />
                        <PhotoCredit image={item.image} className="mt-2" />
                    </figure>
                )}
                {arsip && item.source && (
                    <p className="mm-muted text-[0.8125rem] text-ink-muted">
                        Sumber: {item.source}
                    </p>
                )}
            </article>
        </Reveal>
    );
}

/** Agenda kegiatan: yang akan datang, lalu arsip kegiatan yang sudah berlangsung. */
export function AgendaList() {
    const { agenda } = usePage().props;
    const { mendatang, lalu } = pisahAgenda(agenda);

    return (
        <section aria-label="Daftar agenda" className="pb-16 sm:pb-20">
            <Container className="flex flex-col gap-14">
                <div className="max-w-[52rem]">
                    <h2 className="font-display text-[1.5rem] font-bold text-navy">
                        Akan datang
                    </h2>
                    {mendatang.length === 0 ? (
                        <p className="mm-muted mt-4 border-t border-stone pt-8 text-[1.0625rem] text-ink-muted">
                            Belum ada agenda. Jadwal kegiatan dari Pemerintah
                            Desa akan tampil di sini.
                        </p>
                    ) : (
                        <ol className="mt-4 flex flex-col border-t border-stone pt-6">
                            {mendatang.map((item) => (
                                <Kegiatan key={item.id} item={item} />
                            ))}
                        </ol>
                    )}
                </div>

                {lalu.length > 0 && (
                    <div className="max-w-[52rem]">
                        <h2 className="font-display text-[1.5rem] font-bold text-navy">
                            Sudah berlalu
                        </h2>
                        <p className="mm-muted mt-2 text-[1rem] text-ink-muted">
                            Arsip kegiatan desa beserta dokumentasinya.
                        </p>
                        <ol className="mt-4 flex flex-col border-t border-stone pt-6">
                            {lalu.map((item) => (
                                <Kegiatan key={item.id} item={item} arsip />
                            ))}
                        </ol>
                    </div>
                )}
            </Container>
        </section>
    );
}
