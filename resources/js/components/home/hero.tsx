import {
    motion,
    useReducedMotion,
    useScroll,
    useTransform,
} from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import { hero, images } from '@/data/homepage';
import { PhotoCredit, src, srcSet } from './photo';
import { AppLink, buttonClass, Container, Eyebrow } from './primitives';

export function Hero() {
    const sectionRef = useRef<HTMLElement>(null);
    const reduce = useReducedMotion();
    const asset = images[hero.image];
    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ['start start', 'end start'],
    });
    // Foto bergeser sedikit lebih lambat dari halaman. Dimatikan saat reduced motion.
    const shift = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);

    const line = (index: number) => ({
        initial: reduce ? false : { opacity: 0, y: 28 },
        animate: { opacity: 1, y: 0 },
        transition: {
            duration: 0.8,
            delay: 0.1 + index * 0.12,
            ease: [0.2, 0.7, 0.2, 1] as [number, number, number, number],
        },
    });

    return (
        <section
            id="beranda"
            ref={sectionRef}
            aria-labelledby="hero-title"
            className="pt-8 pb-20 sm:pt-12 sm:pb-28 lg:pt-16 lg:pb-32"
        >
            <Container className="grid items-center gap-12 lg:grid-cols-12 lg:gap-x-6">
                <div className="flex flex-col gap-7 lg:col-span-6 lg:pr-6">
                    <motion.div {...line(0)}>
                        <Eyebrow>{hero.eyebrow}</Eyebrow>
                    </motion.div>

                    <h1
                        id="hero-title"
                        className="font-display text-[clamp(2.5rem,5.4vw,3.5rem)] leading-[1.08] font-extrabold tracking-[-0.02em] text-forest"
                    >
                        <motion.span className="block" {...line(1)}>
                            {hero.titleLines[0]}
                        </motion.span>
                        <motion.span className="block" {...line(2)}>
                            {hero.titleLines[1]}
                        </motion.span>
                    </h1>

                    <motion.p
                        {...line(3)}
                        className="mm-muted max-w-[29rem] text-[1.125rem] leading-[1.65] text-ink-muted sm:text-[1.25rem]"
                    >
                        {hero.description}
                    </motion.p>

                    <motion.div {...line(4)} className="pt-1">
                        <AppLink
                            href={hero.primaryCta.href}
                            className={buttonClass(
                                'forest',
                                'min-h-14 px-8 text-[1.0625rem]',
                            )}
                        >
                            {hero.primaryCta.label}
                            <ArrowRight
                                className="size-5 transition-transform duration-300 group-hover/btn:translate-x-0.5"
                                aria-hidden="true"
                            />
                        </AppLink>
                    </motion.div>
                </div>

                <motion.figure
                    initial={reduce ? false : { opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 0.9,
                        delay: 0.2,
                        ease: [0.2, 0.7, 0.2, 1],
                    }}
                    className="lg:col-span-6"
                >
                    <div className="relative aspect-[4/4.4] overflow-hidden rounded-[8rem_0.75rem_0.75rem_3.5rem] bg-pale sm:aspect-[5/4] lg:aspect-auto lg:h-[35rem] lg:rounded-[17.5rem_1rem_1rem_7.5rem]">
                        <motion.img
                            src={src(hero.image, asset.widths.length - 1)}
                            srcSet={srcSet(hero.image)}
                            sizes="(min-width: 1024px) 50vw, 100vw"
                            alt={asset.alt}
                            width={asset.widths[asset.widths.length - 1]}
                            height={Math.round(
                                asset.widths[asset.widths.length - 1] /
                                    asset.ratio,
                            )}
                            fetchPriority="high"
                            decoding="sync"
                            style={{ y: reduce ? 0 : shift, scale: 1.14 }}
                            className="absolute inset-0 h-full w-full object-cover"
                        />
                    </div>
                    <PhotoCredit image={hero.image} className="mt-3" />
                </motion.figure>
            </Container>
        </section>
    );
}
