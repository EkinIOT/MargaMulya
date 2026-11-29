import { Head } from '@inertiajs/react';
import { useCallback, useState } from 'react';
import { CoastOrnament } from '@/components/home/ornaments';
import { Container, PageHeader, Reveal } from '@/components/home/primitives';
import { MelautLengkap } from '@/components/pesisir/melaut-lengkap';
import { RobLengkap } from '@/components/pesisir/rob-lengkap';
import { TanyaLaut } from '@/components/pesisir/tanya-laut';

const deskripsi =
    'Status banjir rob, penilaian layak melaut, dan tanya jawab kondisi laut untuk nelayan dan warga pesisir Desa Marga Mulya.';

type Pilihan = { perahu: string; zona: string; panjang: number | null };

export default function InfoPesisir() {
    const [pilihan, setPilihan] = useState<Pilihan>({
        perahu: '',
        zona: '',
        panjang: null,
    });
    const simpan = useCallback((p: Pilihan) => {
        setPilihan((lama) =>
            lama.perahu === p.perahu &&
            lama.zona === p.zona &&
            lama.panjang === p.panjang
                ? lama
                : p,
        );
    }, []);

    return (
        <>
            <Head title="Info Pesisir">
                <meta name="description" content={deskripsi} />
            </Head>

            <PageHeader
                ornament={6}
                eyebrow="Pesisir · nelayan dan warga"
                title="Info Pesisir"
                description={deskripsi}
            />

            <section
                aria-label="Status rob dan layak melaut"
                className="relative overflow-hidden pb-10 sm:pb-14"
            >
                <Container className="relative flex flex-col gap-6">
                    <Reveal>
                        <RobLengkap />
                    </Reveal>
                    <Reveal>
                        <MelautLengkap onPilihan={simpan} />
                    </Reveal>
                </Container>
            </section>

            <section
                aria-label="Tanya Laut"
                className="relative overflow-hidden border-y border-stone bg-wash py-10 sm:py-14"
            >
                <CoastOrnament shape={2} tone="wash" corner="bottom-right" />
                <Container className="relative">
                    <Reveal>
                        <TanyaLaut
                            perahu={pilihan.perahu}
                            zona={pilihan.zona}
                            panjang={pilihan.panjang}
                        />
                    </Reveal>
                </Container>
            </section>

            <section
                aria-labelledby="batasan-pesisir"
                className="py-10 sm:py-14"
            >
                <Container className="grid gap-8 lg:grid-cols-2">
                    <Reveal className="flex flex-col gap-3">
                        <h2
                            id="batasan-pesisir"
                            className="font-display text-[1.375rem] leading-tight font-semibold text-navy"
                        >
                            Yang perlu diketahui
                        </h2>
                        <ul className="flex flex-col gap-2.5 text-[1rem] leading-[1.6] text-ink">
                            {[
                                'Ini perkiraan model, bukan peringatan resmi. Utamakan peringatan BMKG, BPBD, dan syahbandar.',
                                'Keputusan berangkat tetap pada nakhoda. Lihat langit, angin, dan laut sendiri.',
                                'Titik prakiraan masih perkiraan lokasi, belum diukur langsung di tiap daerah tangkap.',
                                'Ambang banjir rob desa diatur admin. Kalau belum diisi, status rob hanya perbandingan dengan pasang 3 bulan terakhir.',
                            ].map((t) => (
                                <li key={t} className="flex gap-2.5">
                                    <span
                                        aria-hidden="true"
                                        className="mt-[0.6em] size-1.5 shrink-0 bg-steel"
                                    />
                                    {t}
                                </li>
                            ))}
                        </ul>
                    </Reveal>
                    <Reveal className="flex flex-col gap-3">
                        <h2 className="font-display text-[1.375rem] leading-tight font-semibold text-navy">
                            Sumber data
                        </h2>
                        <p className="mm-muted text-[1rem] leading-[1.65] text-ink-muted">
                            Prakiraan angin, gelombang, dan hujan dari
                            Open-Meteo (CC BY 4.0) serta data BMKG. Pasang surut
                            dihitung dari analisis harmonik. Pedoman batas
                            gelombang menurut panjang perahu memakai BMKG dan
                            Jeong &amp; Im (2023). Model dikembangkan oleh Brian
                            Macrio Armando.
                        </p>
                    </Reveal>
                </Container>
            </section>
        </>
    );
}
