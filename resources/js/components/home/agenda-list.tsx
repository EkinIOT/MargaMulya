import { usePage } from '@inertiajs/react';
import { Clock, MapPin } from 'lucide-react';
import { Container, Reveal } from './primitives';

const day = new Intl.DateTimeFormat('id-ID', { day: 'numeric' });
const month = new Intl.DateTimeFormat('id-ID', { month: 'short' });
const weekday = new Intl.DateTimeFormat('id-ID', { weekday: 'long' });
const full = new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' });

/** Agenda kegiatan mendatang, urut dari yang paling dekat. */
export function AgendaList() {
    const { agenda } = usePage().props;
    const sorted = [...agenda].sort((a, b) => a.date.localeCompare(b.date));

    if (sorted.length === 0) {
        return (
            <section aria-label="Daftar agenda" className="pb-16 sm:pb-20">
                <Container>
                    <p className="mm-muted max-w-[52rem] border-t border-stone pt-8 text-[1.0625rem] text-ink-muted">
                        Belum ada agenda. Jadwal kegiatan dari Pemerintah Desa
                        akan tampil di sini.
                    </p>
                </Container>
            </section>
        );
    }

    return (
        <section aria-label="Daftar agenda" className="pb-16 sm:pb-20">
            <Container>
                <ol className="flex max-w-[52rem] flex-col">
                    {sorted.map((item) => {
                        // Tengah hari supaya tanggal tidak bergeser karena zona waktu.
                        const date = new Date(`${item.date}T12:00:00`);

                        return (
                            <Reveal
                                as="li"
                                key={item.id}
                                className="grid grid-cols-[4.5rem_1fr] gap-5 border-b border-stone py-7 first:pt-2 sm:grid-cols-[5.5rem_1fr] sm:gap-8"
                            >
                                <time
                                    dateTime={item.date}
                                    aria-label={full.format(date)}
                                    className="flex flex-col items-center justify-center rounded-lg border border-stone bg-white py-3 text-navy"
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
                                        <span className="rounded-[4px] bg-tint px-2 py-1 text-[0.75rem] font-semibold text-navy">
                                            {item.category}
                                        </span>
                                    </p>
                                    <h2 className="font-display text-[clamp(1.25rem,2.4vw,1.5rem)] leading-snug font-bold text-navy">
                                        {item.title}
                                    </h2>
                                    <ul className="mm-muted flex flex-col gap-1 text-[1rem] text-ink-muted sm:flex-row sm:gap-6">
                                        <li className="inline-flex items-center gap-2">
                                            <Clock
                                                className="size-4 text-steel"
                                                aria-hidden="true"
                                            />
                                            {item.time}
                                        </li>
                                        <li className="inline-flex items-center gap-2">
                                            <MapPin
                                                className="size-4 text-steel"
                                                aria-hidden="true"
                                            />
                                            {item.place}
                                        </li>
                                    </ul>
                                </article>
                            </Reveal>
                        );
                    })}
                </ol>
            </Container>
        </section>
    );
}
