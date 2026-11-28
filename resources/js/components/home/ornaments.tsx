import { cn } from '@/lib/utils';

/**
 * Ornamen editorial: permukaan terang sengaja bebas ilustrasi generik.
 * API lama dipertahankan agar komponen pemanggil tidak perlu diubah.
 */
type Tone = 'light' | 'dark';

export function Contour(_props: {
    tone?: Tone;
    anchor?: 'top' | 'bottom';
    className?: string;
}) {
    return null;
}

/** Garis editorial tunggal, tidak menyerupai ornamen slide. */
export function SandRule({
    className,
    dark = false,
}: {
    className?: string;
    dark?: boolean;
}) {
    return (
        <span
            aria-hidden="true"
            className={cn(
                'block h-px w-10',
                dark ? 'bg-sand/60' : 'bg-steel/60',
                className,
            )}
        />
    );
}

type OrnamentTone = 'light' | 'wash' | 'dark';

export type CoastShape = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Tidak lagi menggambar gelombang besar di sudut section.
 * Warna permukaan, fotografi, dan konten menjadi pembeda utama.
 * Tekstur khusus hanya diterapkan pada section gelap.
 */
export function CoastOrnament({
    tone = 'light',
    className,
}: {
    shape: CoastShape;
    corner?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
    tone?: OrnamentTone;
    className?: string;
}) {
    if (tone !== 'dark') return null;

    return (
        <div
            aria-hidden="true"
            className={cn(
                'pointer-events-none absolute inset-0 select-none opacity-[0.035]',
                className,
            )}
            style={{
                backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%270 0 160 160%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%27.85%27 numOctaves=%273%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27/%3E%3C/svg%3E")',
                backgroundSize: '160px 160px',
            }}
        />
    );
}
