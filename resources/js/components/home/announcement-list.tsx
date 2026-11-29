import { usePage } from '@inertiajs/react';
import type { Announcement } from '@/data/homepage';
import { Container, ImportantBadge, Reveal, SampleBadge } from './primitives';

/** Pengumuman penting: panel kuning dengan garis di kiri, isi lengkap terbaca langsung. */
function Penting({ item }: { item: Announcement }) {
    return (
        <Reveal
            as="li"
            className="rounded-r-lg border-l-[5px] border-status-amber bg-status-amber-soft px-5 py-6 sm:px-8 sm:py-7"
        >
            <article>
                <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
                    <ImportantBadge />
                    <time className="text-[0.875rem] font-semibold text-navy">
                        {item.date}
                    </time>
                    {item.isSample && <SampleBadge className="py-1" />}
                </p>
                <h3 className="mt-3 font-display text-[clamp(1.375rem,2.6vw,1.75rem)] leading-snug font-bold text-navy">
                    {item.title}
                </h3>
                <p className="mt-2 max-w-[44rem] text-[1.0625rem] leading-[1.7] text-ink">
                    {item.body}
                </p>
            </article>
        </Reveal>
    );
}

/** Pengumuman biasa: tanggal di kolom kiri, judul dan isi di kanan, tanpa kotak. */
function Biasa({ item }: { item: Announcement }) {
    return (
        <Reveal
            as="li"
            className="grid gap-x-8 gap-y-1 border-b border-stone py-6 first:border-t md:grid-cols-[10rem_1fr]"
        >
            <time className="text-[0.875rem] font-semibold text-steel md:pt-1.5">
                {item.date}
            </time>
            <article>
                <h3 className="font-display text-[1.25rem] leading-snug font-bold text-navy">
                    {item.title}
                    {item.isSample && (
                        <SampleBadge className="ml-3 py-0.5 align-middle" />
                    )}
                </h3>
                <p className="mm-muted mt-1.5 max-w-[44rem] text-[1rem] leading-[1.65] text-ink-muted">
                    {item.body}
                </p>
            </article>
        </Reveal>
    );
}

/**
 * Papan pengumuman. Pengumuman yang ditandai penting di CMS dipisah di atas
 * dengan penekanan terkontrol. Yang lain berupa daftar tenang yang mudah dipindai.
 */
export function AnnouncementList() {
    const { pengumuman } = usePage().props;
    const penting = pengumuman.filter((p) => p.important);
    const biasa = pengumuman.filter((p) => !p.important);

    if (pengumuman.length === 0) {
        return (
            <section aria-label="Daftar pengumuman" className="pb-10 sm:pb-14">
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
        <section aria-label="Daftar pengumuman" className="pb-10 sm:pb-14">
            <Container className="flex max-w-[60rem] flex-col gap-12">
                {penting.length > 0 && (
                    <div>
                        <h2 className="mb-4 text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                            Perlu diperhatikan
                        </h2>
                        <ul className="flex flex-col gap-4">
                            {penting.map((item) => (
                                <Penting key={item.id} item={item} />
                            ))}
                        </ul>
                    </div>
                )}

                {biasa.length > 0 && (
                    <div>
                        <h2 className="mb-4 text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                            {penting.length > 0
                                ? 'Pengumuman lainnya'
                                : 'Semua pengumuman'}
                        </h2>
                        <ol className="flex flex-col">
                            {biasa.map((item) => (
                                <Biasa key={item.id} item={item} />
                            ))}
                        </ol>
                    </div>
                )}
            </Container>
        </section>
    );
}
