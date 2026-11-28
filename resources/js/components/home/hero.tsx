import { Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { hero, images } from '@/data/homepage';
import { cn } from '@/lib/utils';
import { Photo } from './photo';
import { Container } from './primitives';
import { SiteSearch } from './site-search';

/** Lama satu foto tampil sebelum berganti. */
const JEDA_MS = 7000;

/**
 * Pembuka Beranda: foto bergantian dengan lapisan navy rata, sapaan, dan kotak pencarian.
 * Lebarnya mengikuti batas konten (1280 px) dan sudutnya membulat.
 * Sudut dibulatkan di lapisan foto, bukan dengan overflow-hidden, supaya
 * daftar hasil pencarian tidak terpotong.
 */
export function Hero() {
    const slides = hero.slides;
    const [index, setIndex] = useState(0);
    const [playing, setPlaying] = useState(true);
    const asset = images[slides[index]];

    // Pengunjung yang memilih kurangi gerakan: foto tidak berganti sendiri.
    useEffect(() => {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setPlaying(false);
        }
    }, []);

    useEffect(() => {
        if (!playing || slides.length < 2) {
            return;
        }

        const timer = window.setTimeout(
            () => setIndex((value) => (value + 1) % slides.length),
            JEDA_MS,
        );

        return () => window.clearTimeout(timer);
    }, [playing, index, slides.length]);

    return (
        <section
            id="beranda"
            aria-labelledby="hero-title"
            className="relative z-10 mx-auto w-full max-w-[1280px] px-3 pt-3 pb-6 sm:px-8 sm:pt-6 sm:pb-10"
        >
            <div className="relative isolate">
                {slides.map((key, i) => (
                    <div
                        key={key}
                        aria-hidden={i !== index}
                        className={cn(
                            'absolute inset-0 -z-10 transition-opacity duration-1000 ease-out motion-reduce:transition-none',
                            i === index ? 'opacity-100' : 'opacity-0',
                        )}
                    >
                        <Photo
                            image={key}
                            sizes="(min-width: 1280px) 1216px, 100vw"
                            priority={i === 0}
                            className="absolute inset-0 rounded-[14px] sm:rounded-[22px]"
                            imgClassName="object-[50%_55%]"
                        />
                    </div>
                ))}
                <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-[14px] bg-linear-to-r from-navy-deep/95 via-navy-deep/80 to-navy-deep/20 max-sm:bg-navy-deep/75 sm:rounded-[22px]"
                />

                <Container className="flex min-h-[32rem] flex-col justify-center gap-6 py-14 sm:min-h-[36rem] lg:min-h-[38rem]">
                    <p className="flex items-center gap-3 text-[0.875rem] font-semibold tracking-[0.12em] text-sand uppercase">
                        <span
                            aria-hidden="true"
                            className="block h-[3px] w-10 bg-sand"
                        />
                        Selamat datang di
                    </p>
                    <div className="flex flex-col gap-2">
                        <h1
                            id="hero-title"
                            className="font-display text-[clamp(2.5rem,6vw,4rem)] leading-[1.05] font-bold tracking-[-0.015em] text-white"
                        >
                            Desa Marga Mulya
                        </h1>
                        <p className="text-[1rem] text-white/85 sm:text-[1.0625rem]">
                            Kecamatan Mauk, Kabupaten Tangerang, Provinsi Banten
                        </p>
                    </div>
                    <p className="max-w-[38rem] text-[1.0625rem] leading-[1.65] text-white/90 sm:text-[1.1875rem]">
                        Desa pesisir yang menjaga mangrove dan lingkungannya.
                        Cari pengumuman, jadwal kegiatan, dan layanan desa di
                        sini.
                    </p>
                    <div className="pt-2">
                        <SiteSearch tone="dark" />
                    </div>
                </Container>

                <p className="absolute top-3 right-4 text-[0.75rem] text-white/70 sm:top-auto sm:right-6 sm:bottom-4">
                    {asset.illustrative ? 'Foto ilustrasi' : 'Foto'} ·{' '}
                    {asset.credit.author}, {asset.credit.license}
                </p>

                {slides.length > 1 && (
                    <div className="absolute bottom-3 left-3 flex items-center sm:bottom-4 sm:left-5">
                        <button
                            type="button"
                            onClick={() => setPlaying((value) => !value)}
                            className="inline-flex size-11 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                        >
                            {playing ? (
                                <Pause className="size-4" aria-hidden="true" />
                            ) : (
                                <Play className="size-4" aria-hidden="true" />
                            )}
                            <span className="sr-only">
                                {playing
                                    ? 'Hentikan pergantian foto'
                                    : 'Putar pergantian foto'}
                            </span>
                        </button>
                        {slides.map((key, i) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setIndex(i)}
                                aria-current={i === index}
                                aria-label={`Foto ${i + 1} dari ${slides.length}: ${images[key].alt}`}
                                className="group inline-flex size-8 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-white"
                            >
                                <span
                                    className={cn(
                                        'h-2 rounded-full transition-all duration-300',
                                        i === index
                                            ? 'w-6 bg-white'
                                            : 'w-2 bg-white/55 group-hover:bg-white/80',
                                    )}
                                />
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}
