import { cn } from '@/lib/utils';

/**
 * Ornamen latar. Selalu aria-hidden dan tidak menangkap klik. Induknya harus `relative`
 * dan `overflow-hidden`, dan isi konten harus `relative` supaya di atasnya.
 */

type Tone = 'light' | 'dark';

const base = 'pointer-events-none absolute select-none';

/** Garis kontur peta, untuk footer. */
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
                stroke={dark ? '#e3c7ad' : '#7f3520'}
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

/** Dua garis pendek berwarna pasir di bawah judul bagian. */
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
            className={cn('flex items-center gap-1.5', className)}
        >
            <span
                className={cn(
                    'block h-[3px] w-9',
                    dark ? 'bg-sand' : 'bg-terra',
                )}
            />
            <span className="block h-[3px] w-2.5 bg-sand" />
        </span>
    );
}

/**
 * Garis pantai berlapis untuk latar section. Tiap bentuk digambar dengan
 * kurva Bezier di kotak 1440 x 560 dan menempel di pojok kanan bawah: lapis
 * luar lebih muda, lapis dalam sedikit lebih tua. Pojok lain didapat dengan
 * mencerminkan pembungkusnya, jadi proporsi kurva tidak pernah melar.
 */
const COAST: [outer: string, inner: string][] = [
    [
        'M60 560 C 380 556, 600 520, 800 462 C 1000 404, 1120 312, 1260 252 C 1340 218, 1400 196, 1440 176 L1440 560 Z',
        'M700 560 C 880 552, 1020 520, 1140 468 C 1250 420, 1340 372, 1440 352 L1440 560 Z',
    ],
    [
        'M 560 560 C 640 490 760 432 900 390 C 1060 342 1180 298 1270 216 C 1330 160 1380 110 1440 90 L 1440 560 Z',
        'M 1010 560 C 1060 510 1140 468 1230 442 C 1330 414 1390 364 1440 320 L 1440 560 Z',
    ],
    [
        'M0 560 C 300 558, 560 540, 820 512 C 1060 486, 1220 478, 1320 430 C 1380 400, 1420 352, 1440 300 L1440 560 Z',
        'M420 560 C 700 556, 920 540, 1100 526 C 1260 514, 1370 496, 1440 470 L1440 560 Z',
    ],
    [
        'M1440 120 C 1330 170, 1180 230, 1000 300 C 860 354, 720 400, 590 438 C 700 444, 880 452, 1060 470 C 1220 486, 1350 520, 1440 540 Z',
        'M1440 250 C 1360 290, 1250 336, 1110 380 C 1030 404, 960 424, 900 440 C 1000 446, 1140 458, 1270 474 C 1350 484, 1410 500, 1440 512 Z',
    ],
    [
        'M 820 560 C 870 450 940 370 1040 298 C 1150 220 1250 160 1330 82 C 1370 42 1410 15 1440 4 L 1440 560 Z',
        'M 1150 560 C 1180 480 1230 420 1300 364 C 1360 316 1410 260 1440 220 L 1440 560 Z',
    ],
    [
        'M240 560 C 560 540, 820 470, 980 380 C 1100 312, 1160 220, 1260 150 C 1330 102, 1390 84, 1440 76 L1440 560 Z',
        'M860 560 C 1020 536, 1150 480, 1240 400 C 1310 338, 1370 300, 1440 286 L1440 560 Z',
    ],
];

type OrnamentTone = 'light' | 'wash' | 'dark' | 'forest';

const COAST_COLOR: Record<OrnamentTone, [outer: string, inner: string]> = {
    light: ['#f1e8da', '#ead9c3'],
    wash: ['#ead9c3', '#e3c7ad'],
    dark: ['#8a3b25', '#944530'],
    forest: ['#27594a', '#2e6554'],
};

const CORNER = {
    'bottom-right': '',
    'bottom-left': '-scale-x-100',
    'top-right': '-scale-y-100',
    'top-left': '-scale-x-100 -scale-y-100',
} as const;

export type CoastShape = 1 | 2 | 3 | 4 | 5 | 6;

/**
 * Ornamen latar section. Induknya harus `relative overflow-hidden` dan
 * konten di atasnya harus `relative`. Di layar kecil bentuknya dibesarkan
 * dua kali supaya tidak menyusut jadi garis tipis di pojok.
 */
export function CoastOrnament({
    shape,
    corner = 'bottom-right',
    tone = 'light',
    className,
}: {
    shape: CoastShape;
    corner?: keyof typeof CORNER;
    tone?: OrnamentTone;
    className?: string;
}) {
    const [outer, inner] = COAST[shape - 1];
    const [outerColor, innerColor] = COAST_COLOR[tone];

    return (
        <div
            aria-hidden="true"
            className={cn(base, 'inset-0', CORNER[corner], className)}
        >
            <svg
                focusable="false"
                viewBox="0 0 1440 560"
                preserveAspectRatio="xMaxYMax meet"
                className="absolute right-0 bottom-0 h-full w-[200%] sm:w-full"
            >
                <path d={outer} fill={outerColor} />
                <path d={inner} fill={innerColor} />
            </svg>
        </div>
    );
}
