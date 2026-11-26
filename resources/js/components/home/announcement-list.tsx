import { announcements } from '@/data/homepage';
import { Container, ImportantBadge, Reveal } from './primitives';

/** Pengumuman resmi. Yang ditandai penting selalu di atas. */
export function AnnouncementList() {
    const sorted = [...announcements].sort(
        (a, b) => Number(b.important) - Number(a.important),
    );

    return (
        <section aria-label="Daftar pengumuman" className="pb-16 sm:pb-20">
            <Container>
                <ol className="flex max-w-[52rem] flex-col">
                    {sorted.map((item) => (
                        <Reveal
                            as="li"
                            key={item.id}
                            className="border-b border-stone py-8 first:pt-2"
                        >
                            <article>
                                <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
                                    {item.important && <ImportantBadge />}
                                    <time className="text-[0.875rem] font-semibold text-moss">
                                        {item.date}
                                    </time>
                                </p>
                                <h2 className="mt-3 font-display text-[clamp(1.25rem,2.4vw,1.5rem)] leading-snug font-bold text-forest">
                                    {item.title}
                                </h2>
                                <p className="mm-muted mt-2 text-[1.0625rem] leading-[1.65] text-ink-muted">
                                    {item.body}
                                </p>
                            </article>
                        </Reveal>
                    ))}
                </ol>
            </Container>
        </section>
    );
}
