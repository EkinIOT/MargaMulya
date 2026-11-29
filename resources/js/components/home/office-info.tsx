import { usePage } from '@inertiajs/react';
import { Clock, MapPin } from 'lucide-react';
import { Container, SectionHeading } from './primitives';
import { VillageMap } from './village-map';
import { CoastOrnament } from './ornaments';
import { useKontak } from '@/hooks/use-kontak';

const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

/** Lokasi kantor desa dan jam pelayanan. */
export function OfficeInfo() {
    const kontak = useKontak();
    const { jamPelayanan } = usePage().props;
    // Admin mengisi jam apa adanya (misalnya "Senin – Jumat"). Bila kosong, tampil hari dengan
    // keterangan menunggu konfirmasi.
    const rows =
        jamPelayanan.length > 0
            ? jamPelayanan
            : days.map((day) => ({ day, time: null }));

    return (
        <section
            aria-labelledby="kantor-title"
            className="relative overflow-hidden border-t border-stone bg-wash py-10 sm:py-14"
        >
            <CoastOrnament
                shape={2}
                corner="bottom-right"
                tone="wash"
                anchor="middle"
            />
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
                        {kontak.address}
                    </p>
                    <div className="rounded-lg border border-stone bg-white">
                        <p className="flex items-center gap-2 border-b border-stone px-5 py-3 font-semibold text-navy">
                            <Clock className="size-4" aria-hidden="true" />
                            Jam pelayanan
                        </p>
                        <ul>
                            {rows.map((row) => (
                                <li
                                    key={row.day}
                                    className="flex justify-between gap-4 border-b border-stone px-5 py-2.5 text-[0.9375rem] last:border-b-0"
                                >
                                    <span className="text-ink">{row.day}</span>
                                    <span className="mm-muted text-right text-ink-muted">
                                        {row.time ?? 'Menunggu konfirmasi'}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
                <VillageMap className="lg:col-span-7" />
            </Container>
        </section>
    );
}
