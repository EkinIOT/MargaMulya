import { usePage } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { jejakHijau } from '@/data/homepage';
import { pisahAgenda } from '@/lib/agenda';
import { ArusTengah, CoastOrnament } from './ornaments';
import { AppLink, Container, CountUp, Reveal } from './primitives';

const tanggal = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long' });

/** Pita ringkas Jejak Hijau. Semua angkanya dihitung dari agenda yang ditandai Jejak Hijau di CMS. */
export function JejakHijau() {
    const { agenda } = usePage().props;
    const kegiatan = agenda
        .filter((item) => item.greenTrail)
        .sort((a, b) => a.date.localeCompare(b.date));
    const { today } = pisahAgenda(agenda);
    const berlangsung = kegiatan.filter((item) => item.date < today);
    const total = berlangsung.reduce(
        (sum, item) => sum + (item.seedlings ?? 0),
        0,
    );
    const sumber = [
        ...new Set(
            berlangsung.flatMap((item) =>
                (item.source ?? '')
                    .split(',')
                    .map((bagian) => bagian.trim())
                    .filter(Boolean),
            ),
        ),
    ].join(', ');

    return (
        <section
            id="jejak-hijau"
            aria-labelledby="jejak-title"
            className="mm-dark relative overflow-hidden bg-navy py-10 text-white sm:py-12"
        >
            <CoastOrnament shape={4} tone="dark" size="lg" />
            <ArusTengah variant={2} tone="dark" />
            <Container className="relative">
                {kegiatan.length === 0 ? (
                    <p className="mm-muted-dark text-[1.0625rem] text-mist">
                        Belum ada kegiatan Jejak Hijau yang dicatat.
                    </p>
                ) : (
                    <Reveal className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-x-10">
                        <div className="lg:col-span-4">
                            <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-sand uppercase">
                                {jejakHijau.eyebrow}
                            </p>
                            <h2
                                id="jejak-title"
                                className="mt-2 font-display text-[clamp(1.375rem,2.4vw,1.75rem)] leading-[1.15] font-semibold text-white"
                            >
                                {jejakHijau.titleLines[0]}{' '}
                                {jejakHijau.titleLines[1]}
                            </h2>
                            <p className="mm-muted-dark mt-3 text-[1rem] leading-[1.6] text-mist">
                                {jejakHijau.description}
                            </p>
                        </div>

                        <div className="border border-white/15 bg-white/[0.08] p-5 sm:p-6 lg:col-span-3">
                            <p>
                                <CountUp
                                    value={total}
                                    className="font-display text-[clamp(2.5rem,5vw,3.25rem)] leading-[0.95] font-bold tracking-[-0.02em] text-white"
                                />
                            </p>
                            <p className="mt-2 font-display text-[1.125rem] leading-snug font-semibold text-white">
                                bibit mangrove ditanam
                            </p>
                            <p className="mm-muted-dark mt-2 text-[0.8125rem] text-mist">
                                {berlangsung.length} aksi tercatat
                            </p>
                            {sumber && (
                                <p className="mm-muted-dark mt-1 text-[0.75rem] text-sand">
                                    Sumber: {sumber}
                                </p>
                            )}
                        </div>

                        <div className="lg:col-span-5">
                            <ol className="divide-y divide-white/15 border-y border-white/15">
                                {kegiatan.map((entry) => {
                                    const akanDatang = entry.date >= today;
                                    return (
                                        <li
                                            key={entry.id}
                                            className="flex items-baseline justify-between gap-4 py-3"
                                        >
                                            <div className="min-w-0">
                                                <p className="text-[0.8125rem] font-semibold text-sand">
                                                    {tanggal.format(
                                                        new Date(
                                                            `${entry.date}T12:00:00`,
                                                        ),
                                                    )}
                                                    {akanDatang &&
                                                        ' · Akan datang'}
                                                </p>
                                                <p className="font-display text-[1.0625rem] leading-snug font-semibold text-white">
                                                    {entry.title}
                                                </p>
                                            </div>
                                            {entry.seedlings && (
                                                <p className="mm-muted-dark shrink-0 text-[0.875rem] text-mist">
                                                    {entry.seedlings.toLocaleString(
                                                        'id-ID',
                                                    )}{' '}
                                                    bibit
                                                </p>
                                            )}
                                        </li>
                                    );
                                })}
                            </ol>
                            <AppLink
                                href="/informasi-desa?tab=agenda"
                                className="mt-4 inline-flex min-h-11 items-center gap-2 text-[1rem] font-semibold text-white underline decoration-[1.5px] underline-offset-4 hover:text-mist"
                            >
                                Lihat arsip kegiatan dan dokumentasi
                                <ArrowRight
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </AppLink>
                        </div>
                    </Reveal>
                )}
            </Container>
        </section>
    );
}
