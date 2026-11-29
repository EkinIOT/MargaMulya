import {
    BarChart3,
    CalendarDays,
    Images,
    Landmark,
    Map,
    Megaphone,
    MessageSquare,
    Store,
    Waves,
    Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { serviceGrid } from '@/data/homepage';
import { AppLink, Container, SectionHeading } from './primitives';
import { ArusTengah, CoastOrnament } from './ornaments';

const icons: Record<(typeof serviceGrid)[number]['id'], LucideIcon> = {
    profil: Landmark,
    pengumuman: Megaphone,
    agenda: CalendarDays,
    data: BarChart3,
    transparansi: Wallet,
    peta: Map,
    pesisir: Waves,
    umkm: Store,
    galeri: Images,
    aspirasi: MessageSquare,
};

/** Pintu masuk ke semua layanan dan informasi desa. */
export function ServiceGrid() {
    return (
        <section
            aria-labelledby="layanan-title"
            className="relative overflow-hidden border-b border-stone bg-wash py-10 sm:py-12"
        >
            <CoastOrnament
                shape={5}
                corner="top-left"
                tone="wash"
                anchor="middle"
            />
            <ArusTengah variant={3} tone="wash" posisi="bawah" />
            <Container className="relative">
                <SectionHeading
                    id="layanan-title"
                    eyebrow="Informasi publik"
                    title="Layanan dan informasi desa"
                />
                <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
                    {serviceGrid.map((item) => {
                        const Icon = icons[item.id];

                        return (
                            <li key={item.id}>
                                <AppLink
                                    href={item.href}
                                    className="group flex h-full flex-col gap-3 rounded-lg border border-stone bg-white p-4 no-underline transition-colors duration-200 hover:border-navy sm:p-5"
                                >
                                    <span className="grid size-11 place-items-center rounded-md bg-terra-soft text-terra-deep transition-colors group-hover:bg-terra group-hover:text-white">
                                        <Icon
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <span className="flex flex-col gap-1">
                                        <span className="text-[1rem] leading-snug font-semibold text-navy">
                                            {item.label}
                                        </span>
                                        <span className="mm-muted text-[0.8125rem] leading-snug text-ink-muted">
                                            {item.description}
                                        </span>
                                    </span>
                                </AppLink>
                            </li>
                        );
                    })}
                </ul>
            </Container>
        </section>
    );
}
