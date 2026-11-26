import { useId } from 'react';
import { cn } from '@/lib/utils';

/**
 * Ornamen latar: garis tipis satu warna, opasitas rendah, hanya di tepi.
 * Selalu aria-hidden dan tidak menangkap klik. Induknya harus `relative`
 * dan `overflow-hidden`, dan isi konten harus `relative` supaya di atasnya.
 */

type Tone = 'light' | 'dark';

const base = 'pointer-events-none absolute select-none';

/** Garis kontur peta, untuk kepala halaman dan footer. */
export function Contour({
    tone = 'light',
    anchor = 'top',
    className,
}: {
    tone?: Tone;
    anchor?: 'top' | 'bottom';
    className?: string;
}) {
    const dark = tone === 'dark';

    return (
        <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 420 300"
            preserveAspectRatio="xMaxYMin slice"
            className={cn(
                base,
                anchor === 'top'
                    ? 'top-0 right-0 h-full w-[min(34rem,90%)]'
                    : 'right-0 bottom-0 h-full w-[min(34rem,90%)] -scale-y-100',
                className,
            )}
        >
            <g
                fill="none"
                stroke={dark ? '#c8b89e' : '#193b50'}
                strokeWidth="1"
                opacity={dark ? 0.22 : 0.16}
            >
                <path d="M430 -10 C 380 25, 330 12, 305 62 C 285 105, 330 140, 395 133 C 440 128, 448 75, 430 -10 Z" />
                <path d="M430 -34 C 355 -10, 285 8, 265 70 C 252 126, 312 168, 402 162 C 458 156, 476 86, 430 -34 Z" />
                <path d="M430 -58 C 330 -34, 245 4, 228 80 C 218 150, 292 200, 408 194 C 478 188, 500 98, 430 -58 Z" />
                <path d="M430 -82 C 305 -58, 205 -4, 190 90 C 182 174, 270 232, 412 226 C 498 220, 524 110, 430 -82 Z" />
                <path d="M430 -106 C 280 -82, 165 -10, 152 100 C 146 198, 248 264, 416 258 C 518 252, 548 122, 430 -106 Z" />
            </g>
        </svg>
    );
}

/** Akar mangrove melengkung yang terpotong di tepi. */
export function Mangrove({
    tone = 'light',
    className,
}: {
    tone?: Tone;
    className?: string;
}) {
    const dark = tone === 'dark';

    return (
        <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 400 400"
            preserveAspectRatio="xMaxYMax slice"
            className={cn(
                base,
                'right-0 bottom-0 h-[20rem] w-[20rem] sm:h-[28rem] sm:w-[28rem]',
                className,
            )}
        >
            <g
                fill="none"
                stroke={dark ? '#c8b89e' : '#193b50'}
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity={dark ? 0.32 : 0.17}
            >
                <path d="M210 420 C 210 330, 245 270, 300 225 C 330 200, 352 160, 362 100" />
                <path d="M275 420 C 275 345, 305 300, 345 272 C 372 252, 392 222, 398 180" />
                <path d="M340 420 C 340 375, 362 345, 400 330" />
                <path d="M240 420 C 244 360, 275 322, 312 302" />
                <path d="M300 225 C 318 212, 340 210, 360 218" />
                <path d="M362 100 C 354 78, 360 56, 372 40" />
            </g>
        </svg>
    );
}

/** Titik grid di satu pojok, dengan tanda plus kecil di dua sudut. */
export function DotGrid({
    tone = 'light',
    className,
}: {
    tone?: Tone;
    className?: string;
}) {
    const id = `dot-${useId().replace(/:/g, '')}`;
    const color = tone === 'dark' ? '#c8b89e' : '#193b50';

    return (
        <svg
            aria-hidden="true"
            focusable="false"
            className={cn(
                base,
                'top-0 right-0 h-36 w-64 sm:h-44 sm:w-80',
                className,
            )}
        >
            <defs>
                <pattern
                    id={id}
                    width="14"
                    height="14"
                    patternUnits="userSpaceOnUse"
                >
                    <circle cx="2" cy="2" r="1.2" fill={color} opacity="0.3" />
                </pattern>
            </defs>
            <rect width="100%" height="100%" fill={`url(#${id})`} />
        </svg>
    );
}

/** Dua tanda plus kecil, penanda ala peta. */
export function PlusMarks({ tone = 'light' }: { tone?: Tone }) {
    const color = tone === 'dark' ? '#c8b89e' : '#456880';

    return (
        <>
            {(
                [
                    'top-5 left-5 sm:left-8',
                    'right-5 bottom-5 sm:right-8',
                ] as const
            ).map((position) => (
                <svg
                    key={position}
                    aria-hidden="true"
                    focusable="false"
                    viewBox="0 0 12 12"
                    className={cn(base, 'size-3', position)}
                >
                    <path
                        d="M0 6h12M6 0v12"
                        stroke={color}
                        strokeWidth="1"
                        opacity="0.6"
                    />
                </svg>
            ))}
        </>
    );
}

/** Dua garis pendek berwarna pasir di bawah judul bagian. */
export function SandRule({ className }: { className?: string }) {
    return (
        <span
            aria-hidden="true"
            className={cn('flex items-center gap-1.5', className)}
        >
            <span className="block h-0.5 w-9 bg-sand" />
            <span className="block h-0.5 w-2.5 bg-sand" />
        </span>
    );
}
