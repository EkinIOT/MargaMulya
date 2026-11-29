import { ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

/** Pencarian yang dijalankan Google Maps di sekitar desa. Tanpa kunci API. */
const PENCARIAN = [
    { label: 'ATM', kata: 'ATM' },
    { label: 'Masjid', kata: 'Masjid' },
    { label: 'Sekolah', kata: 'Sekolah' },
    { label: 'Puskesmas dan klinik', kata: 'Puskesmas Klinik' },
    { label: 'Pasar dan minimarket', kata: 'Pasar Minimarket' },
    { label: 'SPBU', kata: 'SPBU' },
    { label: 'Wisata', kata: 'Wisata Pantai' },
    { label: 'Dermaga', kata: 'Dermaga Pelabuhan' },
    { label: 'Kantor desa', kata: 'Kantor Desa Marga Mulya' },
] as const;

function tautan(kata: string, pusat: [number, number], embed: boolean) {
    const param = new URLSearchParams({
        q: `${kata} dekat Marga Mulya Mauk Tangerang`,
        ll: `${pusat[0]},${pusat[1]}`,
        z: '14',
        hl: 'id',
    });

    if (embed) {
        param.set('output', 'embed');
    }

    return `https://www.google.com/maps?${param.toString()}`;
}

/**
 * Peta Google Maps yang disematkan (iframe resmi dari Google, tanpa kunci API). Pengunjung
 * memilih jenis tempat, lalu Google menampilkan tempat itu di sekitar desa. Data dan penandanya
 * milik Google dan ditampilkan di petanya sendiri, jadi tidak disalin ke situs ini.
 */
export default function PetaGoogleTelusur({
    pusat,
}: {
    pusat: [number, number];
}) {
    const [pilih, setPilih] = useState<(typeof PENCARIAN)[number]>(
        PENCARIAN[0],
    );

    return (
        <div className="border border-stone bg-white">
            <div
                role="group"
                aria-label="Jenis tempat yang dicari"
                className="flex flex-wrap items-center gap-2 border-b border-stone p-3"
            >
                {PENCARIAN.map((p) => (
                    <button
                        key={p.label}
                        type="button"
                        aria-pressed={pilih.label === p.label}
                        onClick={() => setPilih(p)}
                        className={cn(
                            'inline-flex min-h-11 items-center border px-4 text-[0.9375rem] font-medium transition-colors',
                            pilih.label === p.label
                                ? 'border-navy bg-navy text-white'
                                : 'border-stone bg-white text-navy hover:border-steel',
                        )}
                    >
                        {p.label}
                    </button>
                ))}
            </div>

            <div className="relative h-[30rem] bg-stone sm:h-[34rem] lg:h-[38rem]">
                <iframe
                    key={pilih.label}
                    title={`Google Maps: ${pilih.label} di sekitar Desa Marga Mulya`}
                    src={tautan(pilih.kata, pusat, true)}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                    className="absolute inset-0 size-full border-0"
                />
            </div>

            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-stone px-4 py-3 text-[0.875rem] text-ink-muted">
                <span className="mm-muted">
                    Hasil pencarian Google Maps di sekitar desa. Periksa kembali
                    di lapangan.
                </span>
                <a
                    href={tautan(pilih.kata, pusat, false)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-navy underline-offset-4 hover:underline"
                >
                    Buka di Google Maps
                    <ExternalLink className="size-4" aria-hidden="true" />
                </a>
            </p>
        </div>
    );
}
