import { useState } from 'react';
import { DetailProduk, KartuProduk } from '@/components/potensi/produk';
import { pages } from '@/data/homepage';
import type { Produk } from '@/types/potensi';
import {
    AppLink,
    buttonClass,
    Container,
    Reveal,
    SampleBadge,
} from './primitives';

import { CoastOrnament } from './ornaments';

const HREF = pages.umkm;

export function UmkmPreview({
    produk,
    jumlah,
}: {
    produk: Produk[];
    jumlah: number;
}) {
    const [dibuka, setDibuka] = useState<Produk | null>(null);
    const adaSampel = produk.some((p) => p.isSample);
    // Satu baris tiga petak. Bila produknya kurang, ubin ajakan mengisi petak terakhir.
    const ubinAjakan = produk.length > 0 && produk.length < 3;

    return (
        <section
            id="umkm-preview"
            aria-labelledby="umkm-preview-title"
            className="relative overflow-hidden bg-cream py-16 sm:py-20 lg:py-24"
        >
            <CoastOrnament shape={5} />
            <Container className="relative">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-x-8">
                    <Reveal className="flex flex-col justify-between gap-8 rounded-2xl border border-t-[3px] border-stone border-t-navy bg-white p-6 sm:p-10 lg:col-span-4">
                        <div className="flex flex-col gap-5">
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-steel uppercase">
                                    Katalog warga
                                </p>
                                {adaSampel && <SampleBadge />}
                            </div>
                            <h2
                                id="umkm-preview-title"
                                className="font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.1] font-bold tracking-[-0.01em] text-balance text-navy"
                            >
                                Produk UMKM warga desa
                            </h2>
                            <p className="mm-muted text-[1.0625rem] leading-[1.65] text-ink-muted">
                                Pilih produknya, lalu hubungi pembuatnya
                                langsung lewat WhatsApp.
                                {adaSampel &&
                                    ' Tampilan ini masih contoh; produk dan kontak asli diisi pelaku UMKM lewat CMS.'}
                            </p>
                        </div>

                        <div className="flex flex-col gap-4">
                            {jumlah > 0 && (
                                <p className="font-display text-[1.125rem] font-semibold text-navy">
                                    <span className="text-[2.5rem] leading-none tabular-nums">
                                        {jumlah}
                                    </span>{' '}
                                    produk di katalog
                                </p>
                            )}
                            <AppLink
                                href={HREF}
                                className={buttonClass(
                                    'outline',
                                    'w-full sm:w-auto',
                                )}
                            >
                                Buka katalog UMKM
                                <span aria-hidden="true">→</span>
                            </AppLink>
                        </div>
                    </Reveal>

                    {produk.length > 0 ? (
                        <ul className="grid gap-4 min-[480px]:grid-cols-2 sm:gap-5 lg:col-span-8 lg:grid-cols-3">
                            {produk.map((p, i) => (
                                <Reveal
                                    as="li"
                                    key={p.id}
                                    delay={i * 80}
                                    className="h-full"
                                >
                                    <KartuProduk
                                        produk={p}
                                        onBuka={setDibuka}
                                    />
                                </Reveal>
                            ))}
                            {ubinAjakan && (
                                <li className="hidden lg:block">
                                    <AppLink
                                        href={HREF}
                                        className="group relative flex h-full min-h-[16rem] flex-col justify-end gap-2 overflow-hidden rounded-xl border-[1.5px] border-dashed border-steel bg-cream p-6 no-underline transition-colors hover:border-navy"
                                    >
                                        <span className="font-display text-[1.375rem] leading-snug font-bold text-navy">
                                            Lihat semua produk
                                        </span>
                                        <span className="mm-muted text-[0.9375rem] text-ink-muted">
                                            Cari berdasarkan nama atau kategori
                                            di halaman UMKM Desa.
                                        </span>
                                        <span
                                            aria-hidden="true"
                                            className="text-[1.5rem] text-navy transition-transform group-hover:translate-x-1"
                                        >
                                            →
                                        </span>
                                    </AppLink>
                                </li>
                            )}
                        </ul>
                    ) : (
                        <p className="flex items-center justify-center rounded-xl border border-dashed border-steel p-8 text-center text-[1.0625rem] text-ink lg:col-span-8">
                            Produk UMKM muncul di sini setelah diisi lewat CMS.
                        </p>
                    )}
                </div>
            </Container>

            <DetailProduk produk={dibuka} onTutup={() => setDibuka(null)} />
        </section>
    );
}
