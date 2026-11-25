import { hero } from '@/data/homepage';
import { Photo } from './photo';
import { Container, Eyebrow } from './primitives';
import { SiteSearch } from './site-search';

/**
 * Pembuka Beranda: sapaan dan pencarian di kiri, susunan tiga foto
 * (pesisir, nelayan, kantor desa) di kanan.
 */
export function Hero() {
    return (
        <section
            id="beranda"
            aria-labelledby="hero-title"
            className="pt-12 pb-14 sm:pt-16 sm:pb-16"
        >
            <Container className="grid items-center gap-12 lg:grid-cols-12 lg:gap-x-12">
                <div className="flex flex-col gap-6 lg:col-span-6">
                    <Eyebrow>{hero.eyebrow}</Eyebrow>
                    <h1
                        id="hero-title"
                        className="font-display text-[clamp(2.125rem,4.2vw,3rem)] leading-[1.1] font-bold tracking-[-0.01em] text-balance text-forest"
                    >
                        {hero.title}
                    </h1>
                    <p className="mm-muted max-w-[34rem] text-[1.0625rem] leading-[1.65] text-ink-muted sm:text-[1.125rem]">
                        {hero.description}
                    </p>
                    <div className="pt-1">
                        <SiteSearch />
                    </div>
                </div>

                <div className="lg:col-span-6">
                    <div className="grid h-[20rem] grid-cols-5 grid-rows-2 gap-3 sm:h-[26rem] lg:h-[30rem]">
                        <Photo
                            image="heroMangrove"
                            sizes="(min-width: 1024px) 30vw, 60vw"
                            priority
                            showTag
                            className="col-span-3 row-span-2 rounded-lg"
                        />
                        <Photo
                            image="potensiPerahu"
                            sizes="(min-width: 1024px) 20vw, 40vw"
                            showTag
                            tagPosition="bottom-left"
                            className="col-span-2 rounded-lg"
                        />
                        <Photo
                            image={hero.image}
                            sizes="(min-width: 1024px) 20vw, 40vw"
                            className="col-span-2 rounded-lg"
                            imgClassName="object-[50%_40%]"
                        />
                    </div>
                    <p className="mm-muted mt-3 text-[0.75rem] text-ink-muted">
                        Kanan bawah: Kantor Desa Marga Mulya (Enperfectify
                        World, CC BY-SA 4.0). Foto lain adalah foto ilustrasi
                        pesisir, kreditnya ada di bagian bawah halaman.
                    </p>
                </div>
            </Container>
        </section>
    );
}
