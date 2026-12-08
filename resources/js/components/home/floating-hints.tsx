import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

const KUNCI = 'mm-petunjuk-v2-';
const JEDA_AWAL = 1800;
const JEDA_ANTAR = 600;
const LAMA_TAMPIL = 9000;
const LAMA_TRANSISI = 300;

type Petunjuk = {
    id: string;
    judul: string;
    teks: string;
    letak: string;
    panah: string;
};

/** Urutan tampil: Mode Mudah Baca (kiri bawah), lalu Tanya Desa (kanan bawah). */
const DAFTAR: Petunjuk[] = [
    {
        id: 'mudah-baca',
        judul: 'Mode Mudah Baca',
        teks: 'Memperbesar huruf dan menaikkan kontras supaya tulisan lebih mudah dibaca.',
        letak: 'bottom-[4.5rem] left-3 sm:bottom-[5rem] sm:left-5',
        panah: 'left-5',
    },
    {
        id: 'tanya-desa',
        judul: 'Tanya Desa',
        teks: 'Asisten yang menjawab pertanyaan tentang layanan, pengumuman, agenda, dan potensi desa.',
        letak: 'right-3 bottom-[5rem] sm:right-5 sm:bottom-[5.5rem]',
        panah: 'right-6',
    },
];

function sudahDilihat(id: string) {
    try {
        return window.localStorage.getItem(KUNCI + id) === '1';
    } catch {
        return false;
    }
}

function tandaiDilihat(id: string) {
    try {
        window.localStorage.setItem(KUNCI + id, '1');
    } catch {
        // Penyimpanan peramban bisa ditolak; petunjuk cukup muncul lagi nanti.
    }
}

/**
 * Gelembung penjelasan untuk tombol Mode Mudah Baca dan Tanya Desa. Muncul
 * satu per satu pada kunjungan pertama: gelembung berikutnya baru muncul
 * setelah yang sebelumnya ditutup atau hilang sendiri (9 detik). Menekan
 * tombolnya juga menandai petunjuk itu sudah dilihat. Tombol ditandai dengan
 * atribut data-petunjuk-tombol.
 */
export function FloatingHints() {
    const [aktif, setAktif] = useState<number | null>(null);
    const [berikut, setBerikut] = useState(0);
    const [terlihat, setTerlihat] = useState(false);
    const aktifRef = useRef<number | null>(null);
    const menutupRef = useRef(false);

    useEffect(() => {
        aktifRef.current = aktif;
    }, [aktif]);

    function tutup() {
        const indeks = aktifRef.current;

        if (indeks === null || menutupRef.current) {
            return;
        }

        menutupRef.current = true;
        tandaiDilihat(DAFTAR[indeks].id);
        setTerlihat(false);
        window.setTimeout(() => {
            menutupRef.current = false;
            setAktif(null);
        }, LAMA_TRANSISI);
    }

    // Penjadwal: pilih petunjuk berikutnya yang belum pernah dilihat.
    useEffect(() => {
        if (aktif !== null) {
            return;
        }

        let indeks = berikut;

        while (indeks < DAFTAR.length && sudahDilihat(DAFTAR[indeks].id)) {
            indeks += 1;
        }

        if (indeks >= DAFTAR.length) {
            return;
        }

        const mulai = Date.now();
        const jeda = berikut === 0 ? JEDA_AWAL : JEDA_ANTAR;

        // Tunggu juga sampai popup lain (misalnya imbauan darurat) ditutup.
        const periksa = window.setInterval(() => {
            const adaDialog = document.querySelector(
                '[data-slot="dialog-overlay"]',
            );

            if (adaDialog || Date.now() - mulai < jeda) {
                return;
            }

            window.clearInterval(periksa);
            setBerikut(indeks + 1);
            setAktif(indeks);
        }, 300);

        return () => {
            window.clearInterval(periksa);
        };
    }, [aktif, berikut]);

    // Muncul perlahan, lalu hilang sendiri setelah beberapa detik.
    useEffect(() => {
        if (aktif === null) {
            return;
        }

        const muncul = window.setTimeout(() => setTerlihat(true), 30);
        const hilang = window.setTimeout(tutup, LAMA_TAMPIL);

        return () => {
            window.clearTimeout(muncul);
            window.clearTimeout(hilang);
        };
    }, [aktif]);

    // Menekan tombol aslinya menandai petunjuk tombol itu sudah dilihat.
    useEffect(() => {
        const saatTombolDitekan = (event: Event) => {
            if (!(event.target instanceof Element)) {
                return;
            }

            const tombol = event.target.closest('[data-petunjuk-tombol]');
            const id = tombol?.getAttribute('data-petunjuk-tombol');

            if (!id) {
                return;
            }

            tandaiDilihat(id);

            if (
                aktifRef.current !== null &&
                DAFTAR[aktifRef.current].id === id
            ) {
                tutup();
            }
        };

        document.addEventListener('click', saatTombolDitekan, true);

        return () =>
            document.removeEventListener('click', saatTombolDitekan, true);
    }, []);

    if (aktif === null) {
        return null;
    }

    const petunjuk = DAFTAR[aktif];

    return (
        <div
            role="note"
            aria-label={`Petunjuk tombol ${petunjuk.judul}`}
            className={cn(
                'fixed z-40 w-[min(13rem,calc(100vw-1.5rem))] rounded-xl border border-stone bg-white p-3 pr-8 text-[0.8125rem] leading-snug text-ink shadow-[0_14px_36px_-14px_rgba(25,59,80,0.5)] transition-all duration-300 sm:w-60 sm:text-[0.875rem]',
                petunjuk.letak,
                terlihat
                    ? 'translate-y-0 opacity-100'
                    : 'translate-y-2 opacity-0',
            )}
        >
            <p className="font-semibold text-navy">{petunjuk.judul}</p>
            <p className="mt-0.5">{petunjuk.teks}</p>
            <span
                aria-hidden="true"
                className={cn(
                    'absolute -bottom-[7px] size-3.5 rotate-45 border-r border-b border-stone bg-white',
                    petunjuk.panah,
                )}
            />
            <button
                type="button"
                onClick={tutup}
                className="absolute top-1.5 right-1.5 inline-flex size-7 items-center justify-center rounded-full text-ink/60 hover:bg-wash hover:text-ink focus-visible:outline-2 focus-visible:outline-navy"
            >
                <X className="size-4" aria-hidden="true" />
                <span className="sr-only">Tutup petunjuk</span>
            </button>
        </div>
    );
}
