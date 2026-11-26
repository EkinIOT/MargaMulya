import { usePage } from '@inertiajs/react';
import { Container, ImportantBadge, Reveal } from './primitives';

/** Pengumuman resmi. Yang ditandai penting selalu di atas. */
export function AnnouncementList() {
    const { pengumuman } = usePage().props;
    const sorted = [...pengumuman].sort(
        (a, b) => Number(b.important) - Number(a.important),
    );

    if (sorted.length === 0) {
        return (
            <section aria-label="Daftar pengumuman" className="pb-16 sm:pb-20">
                <Container>
                    <p className="mm-muted max-w-[52rem] border-t border-stone pt-8 text-[1.0625rem] text-ink-muted">
                        Belum ada pengumuman. Pengumuman resmi dari Pemerintah
                        Desa akan tampil di sini.
                    </p>
                </Container>
            </section>
        );
    }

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
                                    <time className="text-[0.875rem] font-semibold text-steel">
                                        {item.date}
                                    </time>
                                </p>
                                <h2 className="mt-3 font-display text-[clamp(1.25rem,2.4vw,1.5rem)] leading-snug font-bold text-navy">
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
