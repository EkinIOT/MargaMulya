import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { DetailProduk, KartuProduk } from '@/components/potensi/produk';
import { pages } from '@/data/homepage';
import { cn } from '@/lib/utils';
import type { Produk } from '@/types/potensi';
import {
    AppLink,
    buttonClass,
    Container,
    Reveal,
    SampleBadge,
} from './primitives';
import { ArusTengah, CoastOrnament, SandRule } from './ornaments';

const HREF = pages.umkm;

/** Katalog UMKM di Beranda: judul dan tombol di satu baris, saringan kategori, lalu petak produk. */
export function UmkmPreview({
    produk,
    jumlah,
}: {
    produk: Produk[];
    jumlah: number;
}) {
    const [dibuka, setDibuka] = useState<Produk | null>(null);
    const [kategori, setKategori] = useState('Semua');
    const adaSampel = produk.some((p) => p.isSample);
    const daftarKategori = [
        'Semua',
        ...Array.from(new Set(produk.map((p) => p.category))),
    ];
    const tampil = produk.filter(
        (p) => kategori === 'Semua' || p.category === kategori,
    );

    return (
        <section
            id="umkm-preview"
            aria-labelledby="umkm-preview-title"
            className="relative overflow-hidden bg-wash py-10 sm:py-14"
        >
            <CoastOrnament
                shape={3}
                corner="top-left"
                tone="wash"
                anchor="middle"
                className="opacity-65"
            />
            <ArusTengah
                variant={2}
                tone="wash"
                posisi="atas"
                className="opacity-65"
            />
            <Container className="relative flex flex-col gap-8">
                <Reveal className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
                    <div className="flex max-w-[40rem] flex-col gap-3">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            <p className="text-[0.8125rem] font-semibold tracking-[0.12em] text-terra-deep uppercase">
                                Lapak desa · UMKM warga
                            </p>
                            {adaSampel && <SampleBadge />}
                        </div>
                        <h2
                            id="umkm-preview-title"
                            className="font-display text-[clamp(1.5rem,2.6vw,1.875rem)] leading-[1.12] font-bold tracking-[-0.01em] text-balance text-navy"
                        >
                            Produk Buatan Warga
                        </h2>
                        <SandRule />
                        <p className="mm-muted text-[1.0625rem] leading-[1.65] text-ink-muted">
                            Pilih produknya, lalu hubungi pembuatnya langsung
                            lewat WhatsApp.
                        </p>
                    </div>
                    <AppLink href={HREF} className={buttonClass('primary')}>
                        Lihat semua produk
                        <ArrowRight className="size-4" aria-hidden="true" />
                    </AppLink>
                </Reveal>

                {produk.length > 0 ? (
                    <>
                        {daftarKategori.length > 2 && (
                            <div
                                role="group"
                                aria-label="Saring produk menurut kategori"
                                className="flex flex-wrap gap-2"
                            >
                                {daftarKategori.map((nama) => (
                                    <button
                                        key={nama}
                                        type="button"
                                        aria-pressed={nama === kategori}
                                        onClick={() => setKategori(nama)}
                                        className={cn(
                                            'min-h-10 rounded-none border-[1.5px] px-4 text-[0.875rem] transition-colors duration-200',
                                            nama === kategori
                                                ? 'border-navy bg-navy font-semibold text-white'
                                                : 'border-stone bg-white font-medium text-ink hover:border-navy',
                                        )}
                                    >
                                        {nama}
                                    </button>
                                ))}
                            </div>
                        )}

                        <ul
                            className={cn(
                                'grid gap-4 min-[480px]:grid-cols-2 sm:gap-5 lg:grid-cols-3',
                                produk.length > 3 && 'xl:grid-cols-4',
                            )}
                        >
                            {tampil.map((p, i) => (
                                <Reveal
                                    as="li"
                                    key={p.id}
                                    delay={i * 60}
                                    className="h-full"
                                >
                                    <KartuProduk
                                        produk={p}
                                        onBuka={setDibuka}
                                    />
                                </Reveal>
                            ))}
                        </ul>

                        <p className="mm-muted text-[0.875rem] text-ink-muted">
                            {jumlah} produk warga terbit. Pembelian disepakati
                            langsung antara pembeli dan penjual.
                            {adaSampel &&
                                ' Tampilan ini masih contoh; produk dan kontak asli diisi pelaku UMKM lewat CMS.'}
                        </p>
                    </>
                ) : (
                    <p className="flex items-center justify-center rounded-xl border border-dashed border-steel p-8 text-center text-[1.0625rem] text-ink">
                        Produk UMKM muncul di sini setelah diisi lewat CMS.
                    </p>
                )}
            </Container>

            <DetailProduk produk={dibuka} onTutup={() => setDibuka(null)} />
        </section>
    );
}
