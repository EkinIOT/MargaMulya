import { hero, images } from '@/data/homepage';
import { Photo } from './photo';
import { Container } from './primitives';
import { SiteSearch } from './site-search';

/**
 * Pembuka Beranda: foto selebar layar dengan lapisan hijau tua rata,
 * sapaan, dan kotak pencarian.
 */
export function Hero() {
    const asset = images[hero.image];

    return (
        <section
            id="beranda"
            aria-labelledby="hero-title"
            className="relative isolate"
        >
            <Photo
                image={hero.image}
                sizes="100vw"
                priority
                className="absolute inset-0 -z-10 rounded-none"
                imgClassName="object-[50%_55%]"
            />
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-forest/70"
            />

            <Container className="flex min-h-[34rem] flex-col justify-center gap-6 py-16 sm:min-h-[38rem] lg:min-h-[40rem]">
                <p className="text-[0.875rem] font-semibold tracking-[0.12em] text-sprout uppercase">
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
                    Desa pesisir yang menjaga mangrove dan lingkungannya. Cari
                    pengumuman, jadwal kegiatan, dan layanan desa di sini.
                </p>
                <div className="pt-2">
                    <SiteSearch tone="dark" />
                </div>
            </Container>

            <p className="absolute top-3 right-4 text-[0.75rem] text-white/70 sm:top-auto sm:right-6 sm:bottom-3">
                Foto ilustrasi pesisir · {asset.credit.author},{' '}
                {asset.credit.license}
            </p>
        </section>
    );
}
