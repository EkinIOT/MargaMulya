import { useId } from 'react';
import { cn } from '@/lib/utils';

type Tone = 'light' | 'dark';
type OrnamentTone = Tone | 'wash';
export type CoastShape = 1 | 2 | 3 | 4 | 5 | 6;

const CORNER = {
    'bottom-right': '',
    'bottom-left': '-scale-x-100',
    'top-right': '-scale-y-100',
    'top-left': '-scale-x-100 -scale-y-100',
} as const;

/**
 * Coastal engraving: fine, flowing parallel curves inspired by tidal
 * channels. These are abstract brand graphics, not geographic data.
 * The fade integrates the drawing into the surface rather than creating
 * a hard-edged decorative panel.
 */
function TidalLines({
    variant,
    tone,
    className,
}: {
    variant: CoastShape;
    tone: OrnamentTone;
    className?: string;
}) {
    const id = useId();
    const dark = tone === 'dark';
    const bend = [0, 28, -24, 44, -38, 16][variant - 1];
    const spacing = variant === 3 || variant === 6 ? 19 : 14;

    return (
        <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 720 420"
            preserveAspectRatio="xMaxYMax meet"
            className={cn('pointer-events-none select-none', className)}
        >
            <defs>
                <radialGradient id={id} cx="100%" cy="100%" r="100%">
                    <stop offset="0%" stopColor="white" />
                    <stop offset="42%" stopColor="white" stopOpacity=".85" />
                    <stop offset="100%" stopColor="white" stopOpacity="0" />
                </radialGradient>
                <mask
                    id={id + '-fade'}
                    maskUnits="userSpaceOnUse"
                    x="0"
                    y="0"
                    width="720"
                    height="420"
                >
                    <rect width="720" height="420" fill={'url(#' + id + ')'} />
                </mask>
            </defs>
            <g
                mask={'url(#' + id + '-fade)'}
                fill="none"
                stroke={dark ? '#bdd4c2' : '#50766d'}
                strokeWidth="1.2"
                opacity={OPASITAS_MAKS}
            >
                {Array.from({ length: 15 }, (_, i) => {
                    const t = i * spacing;
                    return (
                        <path
                            key={i}
                            d={`M ${120 + t * 0.8} 440 C ${190 + t} ${322 + bend}, ${335 + t * 0.65} ${390 - t * 0.47}, ${448 + t * 0.75} ${245 - t * 0.48} S ${600 + t * 0.58} ${50 + bend - t * 0.64}, 760 ${15 - t * 0.8}`}
                            vectorEffect="non-scaling-stroke"
                        />
                    );
                })}
            </g>
        </svg>
    );
}

/** Footer uses the same engraving language, not a separate motif. */
export function Contour({
    tone = 'light',
    anchor = 'top',
    className,
}: {
    tone?: Tone;
    anchor?: 'top' | 'bottom';
    className?: string;
}) {
    return (
        <TidalLines
            variant={4}
            tone={tone}
            className={cn(
                'absolute right-0 w-[min(36rem,85%)]',
                anchor === 'top' ? 'top-0 -scale-y-100' : 'bottom-0',
                className,
            )}
        />
    );
}

/** A refined editorial rule with a restrained two-tone detail. */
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
            className={cn('flex h-px w-16 items-center', className)}
        >
            <span className={cn('h-[2px] w-5', dark ? 'bg-sand' : 'bg-navy')} />
            <span
                className={cn(
                    'h-px flex-1',
                    dark ? 'bg-sand/40' : 'bg-steel/40',
                )}
            />
        </span>
    );
}

type Size = 'sm' | 'md' | 'lg';

const SIZE: Record<Size, string> = {
    sm: 'max-h-[18rem] w-[min(66%,28rem)]',
    md: 'max-h-[28rem] w-[min(82%,42rem)]',
    lg: 'max-h-[36rem] w-[min(100%,56rem)]',
};

/** Batas opasitas semua ornamen latar: garis terkuat hanya 5%. */
const OPASITAS_MAKS = 0.05;
const SKALA_OPASITAS = OPASITAS_MAKS / 0.62;

/** Ink colours per surface, all taken from the site palette. */
const INK: Record<OrnamentTone, { main: string; deep: string; k: number }> = {
    light: { main: '#50766d', deep: '#244638', k: 1.55 },
    wash: { main: '#50766d', deep: '#244638', k: 1.45 },
    dark: { main: '#bdd4c2', deep: '#a7c1b4', k: 1.35 },
};

/**
 * Background ornaments for the village site. Six compositions mix geometric
 * forms (cropped, outlined and layered circles, partial arcs) with organic
 * ones (coastal hills, contour lines, flowing curves). Each one hugs a corner
 * and fades towards the content, so it stays in whitespace and never
 * competes with text. Abstract brand graphics, not geographic data.
 */
export function CoastOrnament({
    shape,
    corner = 'bottom-right',
    tone = 'light',
    size = 'md',
    anchor = 'corner',
    className,
}: {
    shape: CoastShape;
    corner?: keyof typeof CORNER;
    tone?: OrnamentTone;
    /** Overall footprint of the drawing. */
    size?: Size;
    /** `middle` centres the drawing on the side edge instead of the corner. */
    anchor?: 'corner' | 'middle';
    className?: string;
}) {
    const uid = useId().replace(/:/g, '');
    const { main: c, deep: d, k } = INK[tone];
    const o = (n: number) =>
        +(Math.min(0.62, n * k) * SKALA_OPASITAS).toFixed(3);
    const stroke = {
        fill: 'none',
        strokeLinecap: 'round' as const,
        vectorEffect: 'non-scaling-stroke' as const,
    };

    return (
        <div
            aria-hidden="true"
            className={cn(
                'pointer-events-none absolute inset-0 overflow-hidden select-none',
                CORNER[corner],
                className,
            )}
        >
            <svg
                focusable="false"
                viewBox="0 0 420 300"
                preserveAspectRatio="xMaxYMax meet"
                className={cn(
                    'absolute right-0 h-full opacity-80 sm:opacity-100',
                    anchor === 'middle'
                        ? 'top-1/2 -translate-y-1/2'
                        : 'bottom-0',
                    SIZE[size],
                )}
            >
                <defs>
                    <linearGradient id={uid + 'g'} x1="0" x2="1" y1="0" y2="0">
                        <stop offset="0" stopColor="white" stopOpacity="0" />
                        <stop offset=".34" stopColor="white" stopOpacity="1" />
                    </linearGradient>
                    <mask
                        id={uid + 'm'}
                        maskUnits="userSpaceOnUse"
                        x="0"
                        y="0"
                        width="420"
                        height="300"
                    >
                        <rect
                            width="420"
                            height="300"
                            fill={'url(#' + uid + 'g)'}
                        />
                    </mask>
                </defs>

                <g mask={'url(#' + uid + 'm)'}>
                    {/* 1 · Coastal landscape: rising sun, layered hills, water lines */}
                    {shape === 1 && (
                        <g>
                            <circle
                                cx="338"
                                cy="146"
                                r="64"
                                fill={c}
                                opacity={o(0.09)}
                            />
                            <circle
                                cx="338"
                                cy="146"
                                r="64"
                                stroke={c}
                                strokeWidth="1.5"
                                opacity={o(0.34)}
                                {...stroke}
                            />
                            <path
                                d="M0 262 Q52 236 98 246 T186 214 Q238 188 280 208 T356 168 Q392 150 420 172 V300 H0Z"
                                fill={c}
                                opacity={o(0.1)}
                            />
                            <path
                                d="M60 300 Q118 262 176 272 T282 232 Q346 204 420 222 V300Z"
                                fill={c}
                                opacity={o(0.18)}
                            />
                            <path
                                d="M170 300 Q228 280 290 286 T420 262 V300Z"
                                fill={c}
                                opacity={o(0.26)}
                            />
                            <g stroke={d} strokeWidth="1.5" opacity={o(0.34)}>
                                <path
                                    d="M250 293 q13 -5 26 0 t26 0 t26 0 t26 0 t26 0"
                                    {...stroke}
                                />
                                <path
                                    d="M318 280 q11 -4 22 0 t22 0 t22 0 t22 0"
                                    {...stroke}
                                />
                            </g>
                        </g>
                    )}

                    {/* 2 · Cropped circle, outline, faint outer ring and a small orbit dot */}
                    {shape === 2 && (
                        <g>
                            <circle
                                cx="420"
                                cy="285"
                                r="156"
                                fill={c}
                                opacity={o(0.15)}
                            />
                            <circle
                                cx="405"
                                cy="269"
                                r="112"
                                stroke={c}
                                strokeWidth="1.5"
                                opacity={o(0.42)}
                                {...stroke}
                            />
                            <circle
                                cx="420"
                                cy="285"
                                r="204"
                                stroke={c}
                                strokeWidth="1.2"
                                opacity={o(0.2)}
                                {...stroke}
                            />
                            <circle
                                cx="264"
                                cy="154"
                                r="4.5"
                                fill={d}
                                opacity={o(0.4)}
                            />
                            <circle
                                cx="264"
                                cy="154"
                                r="10"
                                stroke={d}
                                strokeWidth="1.5"
                                opacity={o(0.28)}
                                {...stroke}
                            />
                        </g>
                    )}

                    {/* 3 · Three layered circles with offset outlines */}
                    {shape === 3 && (
                        <g>
                            <g fill={c}>
                                <circle
                                    cx="430"
                                    cy="325"
                                    r="140"
                                    opacity={o(0.11)}
                                />
                                <circle
                                    cx="455"
                                    cy="350"
                                    r="107"
                                    opacity={o(0.13)}
                                />
                                <circle
                                    cx="346"
                                    cy="322"
                                    r="84"
                                    opacity={o(0.1)}
                                />
                            </g>
                            <circle
                                cx="430"
                                cy="325"
                                r="182"
                                stroke={c}
                                strokeWidth="1.5"
                                opacity={o(0.22)}
                                {...stroke}
                            />
                            <circle
                                cx="346"
                                cy="322"
                                r="116"
                                stroke={d}
                                strokeWidth="1.5"
                                opacity={o(0.2)}
                                {...stroke}
                            />
                        </g>
                    )}

                    {/* 4 · Outlined circle with flowing contour lines */}
                    {shape === 4 && (
                        <g>
                            <circle
                                cx="420"
                                cy="70"
                                r="130"
                                stroke={c}
                                strokeWidth="1.5"
                                opacity={o(0.34)}
                                {...stroke}
                            />
                            <circle
                                cx="420"
                                cy="70"
                                r="176"
                                stroke={c}
                                strokeWidth="1.2"
                                strokeDasharray="1 7"
                                opacity={o(0.4)}
                                {...stroke}
                            />
                            {Array.from({ length: 7 }, (_, i) => (
                                <path
                                    key={i}
                                    d={`M0 ${190 + i * 14} C100 ${142 + i * 14}, 145 ${238 + i * 14}, 228 ${196 + i * 14} S315 ${70 + i * 14}, 420 ${98 + i * 14}`}
                                    stroke={i % 3 === 0 ? d : c}
                                    strokeWidth="1.5"
                                    opacity={o(0.3 - i * 0.026)}
                                    {...stroke}
                                />
                            ))}
                        </g>
                    )}

                    {/* 5 · Organic curve with echoing topographic edges */}
                    {shape === 5 && (
                        <g>
                            <path
                                d="M420 0 V300 H65 C180 286 197 165 305 132 Q380 112 420 0Z"
                                fill={c}
                                opacity={o(0.13)}
                            />
                            {[
                                [-20, -7, 0.36],
                                [-42, -13, 0.26],
                                [-66, -19, 0.17],
                            ].map(([x, y, a]) => (
                                <path
                                    key={x}
                                    d="M-30 306 C20 304 45 302 65 300 C180 286 197 165 305 132 Q380 112 420 0"
                                    transform={`translate(${x} ${y})`}
                                    stroke={d}
                                    strokeWidth="1.5"
                                    opacity={o(a)}
                                    {...stroke}
                                />
                            ))}
                        </g>
                    )}

                    {/* 6 · Small solid circle, outer ring, dotted halo and a partial arc */}
                    {shape === 6 && (
                        <g>
                            <circle
                                cx="415"
                                cy="310"
                                r="97"
                                fill={c}
                                opacity={o(0.1)}
                            />
                            <circle
                                cx="404"
                                cy="300"
                                r="125"
                                stroke={c}
                                strokeWidth="1.5"
                                opacity={o(0.27)}
                                {...stroke}
                            />
                            <circle
                                cx="404"
                                cy="300"
                                r="196"
                                stroke={c}
                                strokeWidth="1.2"
                                strokeDasharray="1 8"
                                opacity={o(0.38)}
                                {...stroke}
                            />
                            <path
                                d="M246.4 272.2 A160 160 0 0 1 376.2 142.4"
                                stroke={d}
                                strokeWidth="2.6"
                                opacity={o(0.34)}
                                {...stroke}
                            />
                        </g>
                    )}
                </g>
            </svg>
        </div>
    );
}

/**
 * Pita garis arus yang melintang di tengah section, dari tepi kiri ke kanan. Melengkapi
 * ornamen sudut supaya latar tidak selalu menumpuk di pojok. Garisnya tipis dan memudar
 * di kedua ujung, jadi teks di atasnya tetap terbaca.
 */
export function ArusTengah({
    variant = 1,
    tone = 'light',
    posisi = 'tengah',
    className,
}: {
    variant?: 1 | 2 | 3;
    tone?: OrnamentTone;
    /** Letak pita secara tegak di dalam section. */
    posisi?: 'atas' | 'tengah' | 'bawah';
    className?: string;
}) {
    const uid = useId().replace(/:/g, '');
    const { main: c, deep: d, k } = INK[tone];
    const [amp, fase, jarak] = (
        [
            [70, 0, 13],
            [95, 120, 16],
            [60, 240, 11],
        ] as const
    )[variant - 1];

    return (
        <div
            aria-hidden="true"
            className={cn(
                'pointer-events-none absolute inset-x-0 h-[min(26rem,85%)] overflow-hidden select-none',
                posisi === 'atas' && 'top-0',
                posisi === 'tengah' && 'top-1/2 -translate-y-1/2',
                posisi === 'bawah' && 'bottom-0',
                className,
            )}
        >
            <svg
                focusable="false"
                viewBox="0 0 1440 400"
                preserveAspectRatio="none"
                className="absolute inset-0 size-full"
            >
                <defs>
                    <linearGradient id={uid + 'g'} x1="0" x2="1" y1="0" y2="0">
                        <stop offset="0" stopColor="white" stopOpacity="0" />
                        <stop offset=".22" stopColor="white" stopOpacity="1" />
                        <stop offset=".78" stopColor="white" stopOpacity="1" />
                        <stop offset="1" stopColor="white" stopOpacity="0" />
                    </linearGradient>
                    <mask
                        id={uid + 'm'}
                        maskUnits="userSpaceOnUse"
                        x="0"
                        y="0"
                        width="1440"
                        height="400"
                    >
                        <rect
                            width="1440"
                            height="400"
                            fill={'url(#' + uid + 'g)'}
                        />
                    </mask>
                </defs>
                <g mask={'url(#' + uid + 'm)'} fill="none">
                    {Array.from({ length: 9 }, (_, i) => {
                        const y = 140 + i * jarak;
                        const a = amp - i * 3;

                        return (
                            <path
                                key={i}
                                d={`M-40 ${y} C${220 + fase / 2} ${y - a}, ${560 + fase / 4} ${y + a}, 760 ${y} S${1180 - fase / 4} ${y - a}, 1480 ${y + a / 3}`}
                                stroke={i % 4 === 0 ? d : c}
                                strokeWidth={i % 4 === 0 ? 1.6 : 1.1}
                                strokeLinecap="round"
                                vectorEffect="non-scaling-stroke"
                                opacity={
                                    +(
                                        Math.min(0.62, (0.26 - i * 0.012) * k) *
                                        SKALA_OPASITAS
                                    ).toFixed(3)
                                }
                            />
                        );
                    })}
                </g>
            </svg>
        </div>
    );
}
