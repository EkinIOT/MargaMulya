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
 * Pola titik-titik yang menggantikan garis arus: kisi titik halus yang
 * memudar menuju tengah section. Grafis merek abstrak, bukan data geografis.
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
    const dark = tone === 'dark';
    const warna = dark ? '#bdd4c2' : '#50766d';
    const jarak = variant === 3 || variant === 6 ? 18 : 14;
    const pudar =
        'radial-gradient(circle at 100% 100%, #000 0%, rgba(0,0,0,.85) 42%, transparent 100%)';

    return (
        <div
            aria-hidden="true"
            className={cn(
                'pointer-events-none aspect-[720/420] select-none',
                className,
            )}
            style={{
                backgroundImage: `radial-gradient(circle, ${warna} 1.5px, transparent 1.9px)`,
                backgroundSize: `${jarak}px ${jarak}px`,
                opacity: dark ? 0.5 : tone === 'wash' ? 0.46 : 0.44,
                maskImage: pudar,
                WebkitMaskImage: pudar,
            }}
        />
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

/** Semua ornamen latar dilembutkan sedikit supaya tidak mengganggu bacaan. */
const REDAM = 0.8;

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
    const o = (n: number) => +(Math.min(0.62, n * k) * REDAM).toFixed(3);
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
 * Pita titik-titik yang melintang di tengah section, dari tepi kiri ke kanan, mengikuti
 * lekuk gelombang. Melengkapi ornamen sudut supaya latar tidak selalu menumpuk di pojok.
 * Titiknya halus dan memudar di kedua ujung, jadi teks di atasnya tetap terbaca.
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
    const { main: c } = INK[tone];
    const [amp, fase, tebal] = (
        [
            [70, 0, 150],
            [95, 120, 170],
            [60, 240, 130],
        ] as const
    )[variant - 1];
    const y = 200;
    const gelombang = `M-40 ${y} C${220 + fase / 2} ${y - amp}, ${560 + fase / 4} ${y + amp}, 760 ${y} S${1180 - fase / 4} ${y - amp}, 1480 ${y + amp / 3}`;
    const mask = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 400" preserveAspectRatio="none"><defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" x2="1440" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".22" stop-color="#fff"/><stop offset=".78" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path d="${gelombang}" fill="none" stroke="url(#g)" stroke-width="${tebal}" stroke-linecap="round"/></svg>`;
    const url = `url("data:image/svg+xml,${encodeURIComponent(mask)}")`;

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
            style={{
                backgroundImage: `radial-gradient(circle, ${c} 1.5px, transparent 1.9px)`,
                backgroundSize: '16px 16px',
                opacity: tone === 'dark' ? 0.5 : 0.42,
                maskImage: url,
                WebkitMaskImage: url,
                maskSize: '100% 100%',
                WebkitMaskSize: '100% 100%',
                maskRepeat: 'no-repeat',
                WebkitMaskRepeat: 'no-repeat',
            }}
        />
    );
}
