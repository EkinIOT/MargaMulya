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

/**
 * Lima ornamen latar bertema pesisir dalam satu gaya: garis tipis 1 px, satu warna,
 * opasitas rendah. Setiap bagian memakai satu variasi, dan dua bagian yang
 * bersebelahan tidak memakai variasi yang sama.
 *
 * - kontur: garis kedalaman laut (layanan, data, anggaran)
 * - akar: akar napas mangrove yang mencuat dari lumpur (kabar, agenda, lokasi)
 * - kelapa: pelepah kelapa (potensi)
 * - mangrove: ranting dan buah bakau (lingkungan, Jejak Hijau)
 * - tambak: petak tambak dan saluran air (ekonomi warga)
 */

const RINGS = [
    'M430 -10 C 380 25, 330 12, 305 62 C 285 105, 330 140, 395 133 C 440 128, 448 75, 430 -10 Z',
    'M430 -34 C 355 -10, 285 8, 265 70 C 252 126, 312 168, 402 162 C 458 156, 476 86, 430 -34 Z',
    'M430 -58 C 330 -34, 245 4, 228 80 C 218 150, 292 200, 408 194 C 478 188, 500 98, 430 -58 Z',
    'M430 -82 C 305 -58, 205 -4, 190 90 C 182 174, 270 232, 412 226 C 498 220, 524 110, 430 -82 Z',
    'M430 -106 C 280 -82, 165 -10, 152 100 C 146 198, 248 264, 416 258 C 518 252, 548 122, 430 -106 Z',
];

const RING_CORE =
    'M430 -10 C 380 25, 330 12, 305 62 C 285 105, 330 140, 395 133 C 440 128, 448 75, 430 -10 Z';

const AKAR = [
    'M0 118 C 120 112, 260 122, 400 114 S 560 112, 620 116',
    'M8.0 116.3 Q8.5 96.9 8.7 84.0',
    'M30.9 117.0 Q31.0 97.4 31.0 84.2',
    'M49.2 117.6 Q49.3 104.0 49.3 94.9',
    'M68.0 118.1 Q64.7 91.3 63.4 73.5',
    'M82.2 118.4 Q84.7 106.8 85.7 99.1',
    'M101.9 118.7 Q105.8 108.2 107.3 101.2',
    'M125.4 119.0 Q126.4 95.2 126.7 79.4',
    'M137.6 119.0 Q137.9 109.1 138.0 102.5',
    'M148.5 119.0 Q146.4 105.3 145.6 96.1',
    'M158.9 118.9 Q158.4 99.3 158.2 86.2',
    'M180.7 118.7 Q181.8 97.9 182.3 84.0',
    'M197.7 118.4 Q197.4 94.5 197.2 78.6',
    'M211.6 118.1 Q215.6 87.0 217.1 66.2',
    'M233.4 117.6 Q231.9 92.7 231.3 76.1',
    'M246.6 117.2 Q243.1 101.3 241.8 90.8',
    'M267.3 116.5 Q270.1 98.3 271.2 86.1',
    'M282.7 116.0 Q285.5 85.7 286.6 65.5',
    'M292.7 115.7 Q296.0 101.5 297.3 92.1',
    'M309.3 115.1 Q308.5 84.4 308.1 63.8',
    'M320.3 114.8 Q322.5 91.6 323.4 76.1',
    'M334.1 114.4 Q332.8 102.9 332.2 95.2',
    'M357.6 113.8 Q354.5 87.8 353.3 70.5',
    'M371.0 113.5 Q367.5 101.7 366.1 93.9',
    'M392.2 113.2 Q392.7 99.7 392.9 90.8',
    'M408.5 113.0 Q410.3 99.3 411.1 90.2',
    'M420.3 113.0 Q417.2 89.5 416.0 73.8',
    'M436.2 113.0 Q434.3 98.8 433.6 89.4',
    'M459.8 113.2 Q458.2 86.3 457.6 68.3',
    'M482.2 113.6 Q481.3 99.5 481.0 90.0',
    'M504.1 114.1 Q500.9 90.6 499.7 75.0',
    'M528.0 114.8 Q526.0 100.6 525.3 91.1',
    'M548.8 115.4 Q547.2 98.7 546.5 87.6',
    'M559.8 115.8 Q560.5 104.3 560.7 96.6',
    'M573.2 116.3 Q572.2 93.7 571.8 78.6',
    'M589.6 116.8 Q589.4 86.5 589.4 66.3',
    'M607.6 117.4 Q605.1 89.0 604.1 70.2',
    'M530 128 h36',
    'M167 134 h22',
    'M437 140 h39',
    'M138 128 h39',
    'M515 134 h31',
    'M262 140 h20',
    'M51 128 h39',
];

const KELAPA = [
    'M430.0 -10.0 L422.0 -8.2 L414.0 -6.2 L406.0 -4.1 L398.0 -1.8 L390.0 0.6 L382.0 3.2 L374.0 5.9 L366.0 8.8 L358.0 11.8 L350.0 15.0 L342.0 18.3 L334.0 21.8 L326.0 25.4 L318.0 29.2 L310.0 33.1 L302.0 37.2 L294.0 41.4 L286.0 45.8 L278.0 50.3 L270.0 55.0 L262.0 59.8 L254.0 64.8 L246.0 69.9 L238.0 75.2 L230.0 80.6 L222.0 86.2 L214.0 91.9 L206.0 97.8 L198.0 103.8 L190.0 110.0 L182.0 116.3 L174.0 122.8 L166.0 129.4 L158.0 136.2 L150.0 143.1 L142.0 150.2 L134.0 157.4 L126.0 164.8 L118.0 172.3 L110.0 180.0',
    'M414.0 -6.2 Q387.5 -24.3 361.0 -7.5',
    'M414.0 -6.2 Q398.0 15.2 382.1 71.6',
    'M398.0 -1.8 Q366.9 -21.0 335.8 -1.1',
    'M398.0 -1.8 Q380.6 24.1 363.2 89.2',
    'M382.0 3.2 Q346.7 -16.6 311.4 6.3',
    'M382.0 3.2 Q363.7 33.3 345.4 106.2',
    'M366.0 8.8 Q327.0 -11.2 288.0 14.8',
    'M366.0 8.8 Q347.3 42.6 328.6 122.3',
    'M350.0 15.0 Q307.9 -4.7 265.7 24.1',
    'M350.0 15.0 Q331.4 51.9 312.8 137.3',
    'M334.0 21.8 Q289.4 2.8 244.8 34.1',
    'M334.0 21.8 Q315.9 61.2 297.8 151.0',
    'M318.0 29.2 Q271.7 11.2 225.3 44.7',
    'M318.0 29.2 Q300.7 70.4 283.5 163.2',
    'M302.0 37.2 Q254.7 20.4 207.4 55.7',
    'M302.0 37.2 Q285.9 79.5 269.8 173.8',
    'M286.0 45.8 Q238.6 30.4 191.1 67.0',
    'M286.0 45.8 Q271.3 88.3 256.6 182.7',
    'M270.0 55.0 Q223.2 41.2 176.5 78.3',
    'M270.0 55.0 Q256.9 96.9 243.8 189.9',
    'M254.0 64.8 Q208.7 52.5 163.4 89.7',
    'M254.0 64.8 Q242.6 105.4 231.1 195.4',
    'M238.0 75.2 Q195.0 64.5 151.9 101.0',
    'M238.0 75.2 Q228.3 113.7 218.6 199.3',
    'M222.0 86.2 Q181.9 77.0 141.9 112.2',
    'M222.0 86.2 Q214.0 121.8 206.0 201.7',
    'M206.0 97.8 Q169.6 90.0 133.2 123.1',
    'M206.0 97.8 Q199.6 129.8 193.2 202.8',
    'M190.0 110.0 Q157.9 103.4 125.7 133.8',
    'M190.0 110.0 Q185.1 137.9 180.2 202.8',
    'M174.0 122.8 Q146.6 117.2 119.3 144.3',
    'M174.0 122.8 Q170.5 146.0 166.9 201.8',
    'M158.0 136.2 Q135.9 131.4 113.7 154.5',
    'M158.0 136.2 Q155.6 154.2 153.3 200.2',
    'M142.0 150.2 Q125.4 145.9 108.8 164.6',
    'M142.0 150.2 Q140.6 162.7 139.1 198.2',
    'M126.0 164.8 Q115.1 160.9 104.3 174.7',
    'M126.0 164.8 Q125.3 171.6 124.6 196.2',
];

const MANGROVE = [
    'M10 300 C 60 250, 110 190, 150 130 C 170 100, 185 70, 200 40',
    'M58.0 252.0 C53.7 222.3 32.8 207.4 9.0 210.9 C9.7 234.9 28.0 252.9 58.0 252.0 Z',
    'M58.0 252.0 L13.9 215.0',
    'M58.0 252.0 C87.7 247.7 102.6 226.8 99.1 203.0 C75.1 203.7 57.1 222.0 58.0 252.0 Z',
    'M58.0 252.0 L95.0 207.9',
    'M104.0 196.0 C102.3 166.0 82.8 149.3 58.7 150.7 C57.3 174.8 74.0 194.3 104.0 196.0 Z',
    'M104.0 196.0 L63.3 155.3',
    'M104.0 196.0 C133.2 189.1 146.3 167.0 140.7 143.6 C116.8 146.4 100.5 166.2 104.0 196.0 Z',
    'M104.0 196.0 L137.0 148.8',
    'M146.0 136.0 C149.5 106.2 133.2 86.4 109.3 83.6 C103.7 107.0 116.8 129.1 146.0 136.0 Z',
    'M146.0 136.0 L113.0 88.8',
    'M146.0 136.0 C173.6 124.2 182.6 100.1 173.0 78.0 C150.0 84.9 137.3 107.2 146.0 136.0 Z',
    'M146.0 136.0 L170.3 83.8',
    'M200.0 40.0 C224.0 24.0 228.6 -0.5 216.0 -19.9 C195.5 -9.3 187.3 14.1 200.0 40.0 Z',
    'M200.0 40.0 L214.4 -13.9',
    'M112 186 C 114 192, 116 196, 118 200',
    'M118 200 C122 222.0, 123 277.0, 119 310 C115 277.0, 115 222.0, 118 200 Z',
    'M115 204 q3 -6 6 0',
    'M150 130 C 154 136, 157 140, 160 144',
    'M160 144 C164 162.4, 165 208.39999999999998, 161 236 C157 208.39999999999998, 157 162.4, 160 144 Z',
    'M157 148 q3 -6 6 0',
];

const TAMBAK = [
    'M4.6 4.0 L91.8 5.2 L91.5 72.2 L8.2 66.4 Z',
    'M91.8 5.2 L168.4 4.3 L175.9 67.6 L91.5 72.2 Z',
    'M168.4 4.3 L264.5 11.4 L259.8 63.0 L175.9 67.6 Z',
    'M264.5 11.4 L335.8 7.0 L335.2 66.1 L259.8 63.0 Z',
    'M8.2 66.4 L91.5 72.2 L91.9 116.3 L7.2 125.9 Z',
    'M175.9 67.6 L259.8 63.0 L255.8 122.5 L175.4 122.3 Z',
    'M259.8 63.0 L335.2 66.1 L334.3 122.3 L255.8 122.5 Z',
    'M7.2 125.9 L91.9 116.3 L98.4 177.1 L15.7 184.4 Z',
    'M91.9 116.3 L175.4 122.3 L168.4 176.0 L98.4 177.1 Z',
    'M175.4 122.3 L255.8 122.5 L263.3 180.4 L168.4 176.0 Z',
    'M255.8 122.5 L334.3 122.3 L343.3 178.0 L263.3 180.4 Z',
];

const TAMBAK_FILL = 'M91.5 72.2 L175.9 67.6 L175.4 122.3 L91.9 116.3 Z';
const TAMBAK_CHANNEL = 'M-10 92 C 80 88, 170 98, 360 86';

type OrnamentTone = 'light' | 'wash' | 'dark';

const ORNAMENT_COLOR: Record<
    OrnamentTone,
    { line: string; fill: string; opacity: number }
> = {
    light: { line: '#193b50', fill: '#e9eff2', opacity: 0.17 },
    wash: { line: '#193b50', fill: '#dde6eb', opacity: 0.17 },
    dark: { line: '#c8b89e', fill: '#21485f', opacity: 0.26 },
};

export type OrnamentVariant =
    | 'kontur'
    | 'akar'
    | 'kelapa'
    | 'mangrove'
    | 'tambak';

/**
 * Satu ornamen latar untuk satu bagian. `tone` mengikuti warna latar bagian.
 * `corner` hanya berlaku untuk kontur: kanan atas (bawaan) atau kiri bawah.
 */
export function SectionOrnament({
    variant,
    tone = 'light',
    corner = 'top-right',
    className,
}: {
    variant: OrnamentVariant;
    tone?: OrnamentTone;
    corner?: 'top-right' | 'bottom-left';
    className?: string;
}) {
    const color = ORNAMENT_COLOR[tone];
    const stroke = {
        fill: 'none',
        stroke: color.line,
        strokeWidth: variant === 'akar' ? 1.3 : 1.1,
        strokeLinecap: 'round' as const,
        strokeLinejoin: 'round' as const,
        opacity: color.opacity,
    };
    const lines = (ds: string[]) => (
        <g {...stroke}>
            {ds.map((d) => (
                <path key={d} d={d} />
            ))}
        </g>
    );

    if (variant === 'kontur') {
        return (
            <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 420 300"
                preserveAspectRatio="xMaxYMin slice"
                className={cn(
                    base,
                    'h-[15rem] w-[min(26rem,75%)] sm:h-[20rem] sm:w-[min(30rem,60%)]',
                    corner === 'top-right'
                        ? 'top-0 right-0'
                        : 'bottom-0 left-0 rotate-180',
                    className,
                )}
            >
                <path d={RING_CORE} fill={color.fill} />
                {lines(RINGS)}
            </svg>
        );
    }

    if (variant === 'akar') {
        return (
            <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 50 620 100"
                preserveAspectRatio="xMaxYMax meet"
                className={cn(
                    base,
                    'right-0 bottom-0 h-16 w-[min(36rem,92%)] sm:h-24 sm:w-[min(42rem,70%)]',
                    className,
                )}
            >
                {lines(AKAR)}
            </svg>
        );
    }

    if (variant === 'kelapa') {
        return (
            <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 -20 440 320"
                preserveAspectRatio="xMaxYMin meet"
                className={cn(
                    base,
                    'top-0 right-0 h-[13rem] w-[min(18rem,55%)] sm:h-[20rem] sm:w-[min(28rem,45%)]',
                    className,
                )}
            >
                {lines(KELAPA)}
            </svg>
        );
    }

    if (variant === 'mangrove') {
        return (
            <svg
                aria-hidden="true"
                focusable="false"
                viewBox="0 -30 230 360"
                preserveAspectRatio="xMinYMax meet"
                className={cn(
                    base,
                    'bottom-0 left-0 hidden h-[20rem] w-[13rem] lg:block',
                    className,
                )}
            >
                {lines(MANGROVE)}
            </svg>
        );
    }

    return (
        <svg
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 360 200"
            preserveAspectRatio="xMaxYMin meet"
            className={cn(
                base,
                'top-0 right-0 h-[9rem] w-[min(16rem,50%)] sm:h-[13rem] sm:w-[min(24rem,40%)]',
                className,
            )}
        >
            <path d={TAMBAK_FILL} fill={color.fill} />
            {lines([...TAMBAK, TAMBAK_FILL])}
            <path d={TAMBAK_CHANNEL} {...stroke} strokeDasharray="3 5" />
        </svg>
    );
}
