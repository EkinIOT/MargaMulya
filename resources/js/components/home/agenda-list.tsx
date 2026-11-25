import { Clock, MapPin } from 'lucide-react';
import { agenda } from '@/data/homepage';
import { Container, Reveal } from './primitives';

const day = new Intl.DateTimeFormat('id-ID', { day: 'numeric' });
const month = new Intl.DateTimeFormat('id-ID', { month: 'short' });
const weekday = new Intl.DateTimeFormat('id-ID', { weekday: 'long' });
const full = new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' });

/** Agenda kegiatan mendatang, urut dari yang paling dekat. */
export function AgendaList() {
    const sorted = [...agenda].sort((a, b) => a.date.localeCompare(b.date));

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
                                    className="flex flex-col items-center justify-center rounded-lg border border-stone bg-white py-3 text-forest"
                                >
                                    <span className="text-[0.75rem] font-semibold tracking-[0.08em] uppercase">
                                        {month.format(date).replace('.', '')}
                                    </span>
                                    <span className="font-display text-[2rem] leading-none font-extrabold">
                                        {day.format(date)}
                                    </span>
                                </time>
                                <article className="flex flex-col gap-2">
                                    <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
                                        <span className="text-[0.875rem] font-semibold text-moss capitalize">
                                            {weekday.format(date)}
                                        </span>
                                        <span className="rounded-[4px] bg-mint px-2 py-1 text-[0.75rem] font-semibold text-forest">
                                            {item.category}
                                        </span>
                                    </p>
                                    <h2 className="font-display text-[clamp(1.25rem,2.4vw,1.5rem)] leading-snug font-bold text-forest">
                                        {item.title}
                                    </h2>
                                    <ul className="mm-muted flex flex-col gap-1 text-[1rem] text-ink-muted sm:flex-row sm:gap-6">
                                        <li className="inline-flex items-center gap-2">
                                            <Clock
                                                className="size-4 text-moss"
                                                aria-hidden="true"
                                            />
                                            {item.time}
                                        </li>
                                        <li className="inline-flex items-center gap-2">
                                            <MapPin
                                                className="size-4 text-moss"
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
