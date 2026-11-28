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
                strokeWidth=".9"
                opacity={dark ? 0.29 : tone === 'wash' ? 0.25 : 0.23}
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

/**
 * An airy, tone-on-tone tidal engraving replaces the solid corner blobs.
 * Keep the artwork behind content, clipped to its section and responsive.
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
    const dark = tone === 'dark';
    return (
        <div
            aria-hidden="true"
            className={cn(
                'pointer-events-none absolute inset-0 select-none',
                CORNER[corner],
                className,
            )}
        >
            <div
                className={cn(
                    'absolute right-0 bottom-0 h-[min(100%,26rem)] w-[min(100%,48rem)]',
                    dark
                        ? 'bg-[radial-gradient(ellipse_at_bottom_right,#50766d_0%,transparent_72%)] opacity-20'
                        : 'bg-[radial-gradient(ellipse_at_bottom_right,#d3ddd5_0%,transparent_72%)] opacity-35',
                )}
            />
            <TidalLines
                variant={shape}
                tone={tone}
                className="absolute right-0 bottom-0 h-full max-h-[26rem] w-[min(100%,48rem)]"
            />
        </div>
    );
}
