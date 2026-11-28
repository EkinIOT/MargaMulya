import {
    ArrowRight,
    BarChart3,
    CalendarDays,
    Images,
    Landmark,
    Map,
    Megaphone,
    MessageSquare,
    Store,
    Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { serviceGrid } from '@/data/homepage';
import { AppLink, Container, SectionHeading } from './primitives';
import { CoastOrnament } from './ornaments';

const icons: Record<(typeof serviceGrid)[number]['id'], LucideIcon> = {
    profil: Landmark,
    pengumuman: Megaphone,
    agenda: CalendarDays,
    data: BarChart3,
    transparansi: Wallet,
    peta: Map,
    umkm: Store,
    galeri: Images,
    aspirasi: MessageSquare,
};

/** Pintu masuk ke semua layanan dan informasi desa: satu aksi utama, sisanya daftar isi. */
export function ServiceGrid() {
    const aspirasi = serviceGrid.find((item) => item.id === 'aspirasi')!;
    const lainnya = serviceGrid.filter((item) => item.id !== 'aspirasi');

    return (
        <section
            aria-labelledby="layanan-title"
            className="relative overflow-hidden border-b border-stone bg-wash py-14 sm:py-20"
        >
            <CoastOrnament shape={2} corner="top-right" tone="wash" />
            <Container className="relative grid gap-10 lg:grid-cols-12 lg:gap-x-14">
                <div className="flex flex-col gap-8 lg:col-span-4">
                    <SectionHeading
                        id="layanan-title"
                        eyebrow="Informasi publik"
                        title="Layanan dan informasi desa"
                    />
                    <AppLink
                        href={aspirasi.href}
                        className="group mm-dark flex flex-col gap-3 rounded-lg bg-navy p-6 text-white no-underline transition-colors duration-200 hover:bg-navy-deep"
                    >
                        <MessageSquare
                            className="size-7 text-sand"
                            aria-hidden="true"
                        />
                        <span className="font-display text-[1.375rem] leading-tight font-bold">
                            {aspirasi.label}
                        </span>
                        <span className="text-[0.9375rem] text-sky">
                            {aspirasi.description}
                        </span>
                        <span className="mt-2 inline-flex items-center gap-2 text-[0.9375rem] font-semibold">
                            Tulis sekarang
                            <ArrowRight
                                className="size-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none"
                                aria-hidden="true"
                            />
                        </span>
                    </AppLink>
                </div>
                <ul className="grid gap-x-10 sm:grid-cols-2 lg:col-span-8">
                    {lainnya.map((item) => {
                        const Icon = icons[item.id];

                        return (
                            <li key={item.id}>
                                <AppLink
                                    href={item.href}
                                    className="group flex min-h-[4.5rem] items-center gap-4 border-t border-navy/25 py-4 no-underline transition-colors duration-200 hover:border-navy"
                                >
                                    <Icon
                                        className="size-6 shrink-0 text-steel transition-colors group-hover:text-navy"
                                        aria-hidden="true"
                                    />
                                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                                        <span className="text-[1.0625rem] leading-snug font-semibold text-navy">
                                            {item.label}
                                        </span>
                                        <span className="mm-muted text-[0.8125rem] leading-snug text-ink-muted">
                                            {item.description}
                                        </span>
                                    </span>
                                    <ArrowRight
                                        className="size-4 shrink-0 text-navy opacity-0 transition-all duration-200 group-hover:translate-x-1 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
                                        aria-hidden="true"
                                    />
                                </AppLink>
                            </li>
                        );
                    })}
                </ul>
            </Container>
        </section>
    );
}
