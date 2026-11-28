import { closing } from '@/data/homepage';
import {
    AppLink,
    buttonClass,
    Container,
    Reveal,
    textLinkClass,
} from './primitives';
import { useKontak } from '@/hooks/use-kontak';

/** Penutup Beranda: ajakan menyampaikan aspirasi dan alamat kantor desa. */
export function ClosingCta() {
    const kontak = useKontak();
    return (
        <section aria-labelledby="penutup-title" className="pb-16 sm:pb-20">
            <Container>
                <Reveal className="grid gap-8 rounded-lg bg-navy p-8 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-x-10">
                    <div className="flex flex-col gap-3 lg:col-span-7">
                        <h2
                            id="penutup-title"
                            className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.15] font-bold tracking-[-0.01em] text-balance text-white"
                        >
                            {closing.title}
                        </h2>
                        <p className="mm-muted-dark text-[1.0625rem] leading-[1.65] text-mist-soft">
                            {closing.description}
                        </p>
                        <p className="text-[0.9375rem] text-white">
                            <span className="font-semibold">Kantor desa:</span>{' '}
                            {kontak.address}
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-7 gap-y-3 lg:col-span-5 lg:justify-end">
                        <AppLink
                            href={closing.primaryCta.href}
                            className={buttonClass('primary')}
                        >
                            {closing.primaryCta.label}
                        </AppLink>
                        <a
                            href={closing.secondaryCta.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={textLinkClass(
                                'text-white hover:text-sand',
                            )}
                        >
                            {closing.secondaryCta.label} ↗
                            <span className="sr-only">(membuka tab baru)</span>
                        </a>
                    </div>
                </Reveal>
            </Container>
        </section>
    );
}
