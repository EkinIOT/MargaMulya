import { hero, images } from '@/data/homepage';
import { Photo } from './photo';
import { Container } from './primitives';
import { SiteSearch } from './site-search';

/**
 * Pembuka Beranda: foto dengan lapisan navy rata, sapaan, dan kotak pencarian.
 * Lebarnya mengikuti batas konten (1280 px) dan sudutnya membulat.
 * Sudut dibulatkan di lapisan foto, bukan dengan overflow-hidden, supaya
 * daftar hasil pencarian tidak terpotong.
 */
export function Hero() {
    const asset = images[hero.image];

    return (
        <section
            id="beranda"
            aria-labelledby="hero-title"
            className="relative z-10 mx-auto w-full max-w-[1280px] px-3 pt-3 pb-6 sm:px-8 sm:pt-6 sm:pb-10"
        >
            <div className="relative isolate">
                <Photo
                    image={hero.image}
                    sizes="(min-width: 1280px) 1216px, 100vw"
                    priority
                    className="absolute inset-0 -z-10 rounded-2xl sm:rounded-3xl"
                    imgClassName="object-[50%_55%]"
                />
                <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-2xl bg-navy/70 sm:rounded-3xl"
                />

                <Container className="flex min-h-[32rem] flex-col justify-center gap-6 py-14 sm:min-h-[36rem] lg:min-h-[38rem]">
                    <p className="text-[0.875rem] font-semibold tracking-[0.12em] text-sand uppercase">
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
                    Foto ilustrasi pesisir · {asset.credit.author},{' '}
                    {asset.credit.license}
                </p>
            </div>
        </section>
    );
}
