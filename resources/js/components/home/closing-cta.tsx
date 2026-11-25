import { closing, site } from '@/data/homepage';
import {
    AppLink,
    buttonClass,
    Container,
    Reveal,
    textLinkClass,
} from './primitives';

/** Penutup Beranda: ajakan menyampaikan aspirasi dan alamat kantor desa. */
export function ClosingCta() {
    return (
        <section aria-labelledby="penutup-title" className="pb-16 sm:pb-20">
            <Container>
                <Reveal className="grid gap-8 rounded-lg border border-stone bg-pale p-8 sm:p-10 lg:grid-cols-12 lg:items-center lg:gap-x-10">
                    <div className="flex flex-col gap-3 lg:col-span-7">
                        <h2
                            id="penutup-title"
                            className="font-display text-[clamp(1.75rem,3.4vw,2.25rem)] leading-[1.15] font-extrabold tracking-[-0.015em] text-balance text-forest"
                        >
                            {closing.title}
                        </h2>
                        <p className="mm-muted text-[1.0625rem] leading-[1.65] text-ink-muted">
                            {closing.description}
                        </p>
                        <p className="text-[0.9375rem] text-ink">
                            <span className="font-semibold">Kantor desa:</span>{' '}
                            {site.address}
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-7 gap-y-3 lg:col-span-5 lg:justify-end">
                        <AppLink
                            href={closing.primaryCta.href}
                            className={buttonClass('forest')}
                        >
                            {closing.primaryCta.label}
                        </AppLink>
                        <a
                            href={closing.secondaryCta.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={textLinkClass()}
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
