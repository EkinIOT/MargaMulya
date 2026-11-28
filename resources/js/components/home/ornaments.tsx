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

/** Abstract tidal contours; decorative, not map data. */
function Tides({ dark = false }: { dark?: boolean }) {
    return (
        <g fill="none" stroke={dark ? '#bdd4c2' : '#50766d'} strokeWidth="1" opacity={dark ? 0.26 : 0.24}>
            {Array.from({ length: 6 }, (_, i) => (
                <path key={i} d={`M 0 ${190 + i * 14} C 100 ${142 + i * 14}, 145 ${238 + i * 14}, 228 ${196 + i * 14} S 315 ${70 + i * 14}, 420 ${98 + i * 14}`} vectorEffect="non-scaling-stroke" />
            ))}
        </g>
    );
}

/** A stylised coastal landscape, not a depiction of an actual location. */
function Landscape() {
    return (
        <g>
            <path d="M0 280 Q60 246 105 258 T190 220 Q240 190 277 214 T350 165 Q390 145 420 170 V300 H0Z" fill="#50766d" opacity=".12" />
            <path d="M80 300 Q142 268 190 280 T290 237 Q350 209 420 222 V300Z" fill="#50766d" opacity=".24" />
            <path d="M0 297 Q150 283 250 290 T420 272" fill="none" stroke="#50766d" opacity=".25" />
        </g>
    );
}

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
        <svg aria-hidden="true" focusable="false" viewBox="0 0 420 300" preserveAspectRatio="xMaxYMax meet"
            className={cn('pointer-events-none absolute right-0 w-[min(28rem,80%)] select-none', anchor === 'top' ? 'top-0 -scale-y-100' : 'bottom-0', className)}>
            <Tides dark={tone === 'dark'} />
        </svg>
    );
}

export function SandRule({
    className,
    dark = false,
}: {
    className?: string;
    dark?: boolean;
}) {
    return (
        <span aria-hidden="true" className={cn('flex items-center gap-1.5', className)}>
            <span className={cn('h-[2px] w-9', dark ? 'bg-sand' : 'bg-navy')} />
            <span className={cn('h-px w-3', dark ? 'bg-sand/50' : 'bg-steel/50')} />
        </span>
    );
}

/** Six complementary compositions: cropped discs, arcs, coastal forms and
 * fine contour lines. Keep artwork at the edges and beneath readable content. */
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
    const color = dark ? '#bdd4c2' : '#50766d';
    return (
        <div aria-hidden="true" className={cn('pointer-events-none absolute inset-0 overflow-hidden select-none', CORNER[corner], className)}>
            <svg focusable="false" viewBox="0 0 420 300" preserveAspectRatio="xMaxYMax meet"
                className="absolute right-0 bottom-0 h-full max-h-[22rem] w-[min(72%,34rem)] opacity-75 sm:opacity-100">
                {shape === 1 && <Landscape />}
                {shape === 2 && (
                    <g>
                        <circle cx="420" cy="285" r="156" fill={color} opacity=".15" />
                        <circle cx="405" cy="269" r="112" fill="none" stroke={color} strokeWidth="1" opacity=".4" />
                    </g>
                )}
                {shape === 3 && (
                    <g fill={color}>
                        <circle cx="430" cy="325" r="140" opacity=".11" />
                        <circle cx="455" cy="350" r="107" opacity=".13" />
                    </g>
                )}
                {shape === 4 && (
                    <>
                        <circle cx="420" cy="70" r="130" fill="none" stroke={color} strokeWidth="1" opacity=".34" />
                        <Tides dark={dark} />
                    </>
                )}
                {shape === 5 && <path d="M420 0 V300 H65 C180 286 197 165 305 132 Q380 112 420 0Z" fill={color} opacity=".13" />}
                {shape === 6 && (
                    <g>
                        <circle cx="415" cy="310" r="97" fill={color} opacity=".10" />
                        <circle cx="404" cy="300" r="125" fill="none" stroke={color} strokeWidth="1" opacity=".27" />
                    </g>
                )}
            </svg>
        </div>
    );
}
