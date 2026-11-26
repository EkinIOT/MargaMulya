import { Clock, MapPin } from 'lucide-react';
import { office, site } from '@/data/homepage';
import { Container, SectionHeading } from './primitives';
import { VillageMap } from './village-map';
import { Compass } from './ornaments';

const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

/** Lokasi kantor desa dan jam pelayanan. */
export function OfficeInfo() {
    return (
        <section
            aria-labelledby="kantor-title"
            className="relative overflow-hidden py-16 sm:py-20"
        >
            <Compass className="top-auto -right-14 -bottom-14 sm:-right-12" />
            <Container className="relative grid gap-10 lg:grid-cols-12 lg:gap-x-10">
                <div className="flex flex-col gap-6 lg:col-span-5">
                    <SectionHeading
                        id="kantor-title"
                        eyebrow="Kantor desa"
                        title="Lokasi dan jam pelayanan"
                    />
                    <p className="flex gap-3 text-[1rem] text-ink">
                        <MapPin
                            className="mt-0.5 size-5 shrink-0 text-steel"
                            aria-hidden="true"
                        />
                        {site.address}
                    </p>
                    <div className="rounded-lg border border-stone bg-white">
                        <p className="flex items-center gap-2 border-b border-stone px-5 py-3 font-semibold text-navy">
                            <Clock className="size-4" aria-hidden="true" />
                            Jam pelayanan
                        </p>
                        <ul>
                            {days.map((day) => {
                                const row = office.hours?.find(
                                    (item) => item.day === day,
                                );

                                return (
                                    <li
                                        key={day}
                                        className="flex justify-between border-b border-stone px-5 py-2.5 text-[0.9375rem] last:border-b-0"
                                    >
                                        <span className="text-ink">{day}</span>
                                        <span className="mm-muted text-ink-muted">
                                            {row?.time ?? 'Menunggu konfirmasi'}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>
                <VillageMap className="lg:col-span-7" />
            </Container>
        </section>
    );
}
