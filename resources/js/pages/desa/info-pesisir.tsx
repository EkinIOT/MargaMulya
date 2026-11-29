import { Head } from '@inertiajs/react';
import { useCallback, useRef, useState } from 'react';
import { ArusTengah, CoastOrnament } from '@/components/home/ornaments';
import { Container, PageHeader, Reveal } from '@/components/home/primitives';
import {
    MelautLengkap,
    type PermintaanCek,
} from '@/components/pesisir/melaut-lengkap';
import { PetaLaut } from '@/components/pesisir/peta-laut';
import type { Profil } from '@/components/pesisir/peta-tipe';
import { RobLengkap } from '@/components/pesisir/rob-lengkap';
import { TanyaLaut } from '@/components/pesisir/tanya-laut';
import { useJson, type Pilihan } from '@/components/pesisir/umum';

const deskripsi = 'Status rob, kondisi laut, dan layak melaut.';

type Pilihan3 = { perahu: string; zona: string; panjang: number | null };

export default function InfoPesisir() {
    const pilihan = useJson<Pilihan>('/pesisir/pilihan');
    const [profil, setProfil] = useState<Profil>({
        perahu: '',
        panjang: '',
        durasi: '',
    });
    const ubahProfil = useCallback(
        (p: Partial<Profil>) => setProfil((lama) => ({ ...lama, ...p })),
        [],
    );
    const [permintaan, setPermintaan] = useState<PermintaanCek | null>(null);
    const nomor = useRef(0);
    const [untukTanya, setUntukTanya] = useState<Pilihan3>({
        perahu: '',
        zona: '',
        panjang: null,
    });
    const simpan = useCallback((p: Pilihan3) => {
        setUntukTanya((lama) =>
            lama.perahu === p.perahu &&
            lama.zona === p.zona &&
            lama.panjang === p.panjang
                ? lama
                : p,
        );
    }, []);

    function cekPerjalanan(zona: string, berangkat: string) {
        setPermintaan({ id: ++nomor.current, zona, berangkat });
        window.requestAnimationFrame(() =>
            document.getElementById('cek-layak-melaut')?.scrollIntoView({
                behavior: window.matchMedia('(prefers-reduced-motion: reduce)')
                    .matches
                    ? 'auto'
                    : 'smooth',
                block: 'start',
            }),
        );
    }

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
                aria-label="Peta prakiraan kondisi laut"
                className="relative overflow-hidden pb-10 sm:pb-14"
            >
                <Container className="relative">
                    <Reveal>
                        <PetaLaut
                            pilihan={pilihan}
                            profil={profil}
                            onProfil={ubahProfil}
                            onCek={cekPerjalanan}
                        />
                    </Reveal>
                </Container>
            </section>

            <section
                aria-label="Status rob dan layak melaut"
                className="relative overflow-hidden border-y border-stone bg-wash py-10 sm:py-14"
            >
                <CoastOrnament
                    shape={2}
                    tone="wash"
                    corner="bottom-left"
                    anchor="middle"
                />
                <ArusTengah variant={1} tone="wash" />
                <Container className="relative flex flex-col gap-6">
                    <Reveal>
                        <RobLengkap />
                    </Reveal>
                    <Reveal>
                        <MelautLengkap
                            pilihan={pilihan}
                            profil={profil}
                            onProfil={ubahProfil}
                            permintaan={permintaan}
                            onPilihan={simpan}
                        />
                    </Reveal>
                </Container>
            </section>

            <section aria-label="Tanya Laut" className="py-10 sm:py-14">
                <Container>
                    <Reveal>
                        <TanyaLaut
                            perahu={untukTanya.perahu}
                            zona={untukTanya.zona}
                            panjang={untukTanya.panjang}
                        />
                    </Reveal>
                </Container>
            </section>

            <section
                aria-labelledby="batasan-pesisir"
                className="border-t border-stone bg-wash py-10 sm:py-14"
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
                                'Peta hanya menampilkan titik daerah tangkap yang terdaftar. Warna satu titik tidak berlaku untuk laut di sekitarnya.',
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
                            Open-Meteo (CC BY 4.0) serta data BMKG. Peta dasar
                            dari OpenStreetMap. Pasang surut dihitung dari
                            analisis harmonik. Pedoman batas gelombang menurut
                            panjang perahu memakai BMKG dan Jeong &amp; Im
                            (2023).
                        </p>
                    </Reveal>
                </Container>
            </section>
        </>
    );
}
