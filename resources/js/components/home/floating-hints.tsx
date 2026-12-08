import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

const KUNCI = 'mm-petunjuk-tombol-v1';
const JEDA_MUNCUL = 1800;
const LAMA_TAMPIL = 15000;

function sudahDilihat() {
    try {
        return window.localStorage.getItem(KUNCI) === '1';
    } catch {
        return false;
    }
}

function tandaiDilihat() {
    try {
        window.localStorage.setItem(KUNCI, '1');
    } catch {
        // Penyimpanan peramban bisa ditolak; petunjuk cukup muncul lagi nanti.
    }
}

/**
 * Gelembung penjelasan di atas tombol Mode Mudah Baca (kiri bawah) dan
 * Tanya Desa (kanan bawah). Muncul sekali pada kunjungan pertama, hilang
 * sendiri setelah beberapa detik, saat ditutup, atau saat salah satu tombol
 * ditekan. Tombol ditandai dengan atribut data-petunjuk-tombol.
 */
export function FloatingHints() {
    const [ada, setAda] = useState(false);
    const [terlihat, setTerlihat] = useState(false);

    useEffect(() => {
        if (sudahDilihat()) {
            return;
        }

        const timers: number[] = [];
        const mulai = Date.now();
        let sudahMuncul = false;

        // Tunggu sampai popup lain (misalnya imbauan darurat) ditutup.
        const periksa = window.setInterval(() => {
            const adaDialog = document.querySelector(
                '[data-slot="dialog-overlay"]',
            );

            if (sudahMuncul || adaDialog || Date.now() - mulai < JEDA_MUNCUL) {
                return;
            }

            sudahMuncul = true;
            window.clearInterval(periksa);
            setAda(true);
            timers.push(window.setTimeout(() => setTerlihat(true), 30));
            timers.push(
                window.setTimeout(() => {
                    setTerlihat(false);
                    timers.push(window.setTimeout(() => setAda(false), 300));
                    tandaiDilihat();
                }, LAMA_TAMPIL),
            );
        }, 400);

        return () => {
            window.clearInterval(periksa);
            timers.forEach((id) => window.clearTimeout(id));
        };
    }, []);

    useEffect(() => {
        if (!ada) {
            return;
        }

        const tutupSaatTombolDitekan = (event: Event) => {
            if (
                event.target instanceof Element &&
                event.target.closest('[data-petunjuk-tombol]')
            ) {
                tutup();
            }
        };
        document.addEventListener('click', tutupSaatTombolDitekan, true);

        return () =>
            document.removeEventListener('click', tutupSaatTombolDitekan, true);
    }, [ada]);

    function tutup() {
        tandaiDilihat();
        setTerlihat(false);
        window.setTimeout(() => setAda(false), 300);
    }

    if (!ada) {
        return null;
    }

    const dasar =
        'fixed z-40 w-[min(11rem,calc(50vw-1.25rem))] rounded-xl border border-stone bg-white p-3 pr-8 text-[0.8125rem] leading-snug text-ink shadow-[0_14px_36px_-14px_rgba(25,59,80,0.5)] transition-all duration-300 sm:w-60 sm:text-[0.875rem]';
    const tampil = terlihat
        ? 'translate-y-0 opacity-100'
        : 'translate-y-2 opacity-0';
    const panah =
        'absolute -bottom-[7px] size-3.5 rotate-45 border-r border-b border-stone bg-white';

    return (
        <div role="note" aria-label="Petunjuk tombol">
            <div
                className={cn(
                    dasar,
                    tampil,
                    'bottom-[4.5rem] left-3 sm:bottom-[5rem] sm:left-5',
                )}
            >
                <p className="font-semibold text-navy">Mode Mudah Baca</p>
                <p className="mt-0.5">
                    Memperbesar huruf dan menaikkan kontras supaya tulisan lebih
                    mudah dibaca.
                </p>
                <span aria-hidden="true" className={cn(panah, 'left-5')} />
                <button
                    type="button"
                    onClick={tutup}
                    className="absolute top-1.5 right-1.5 inline-flex size-7 items-center justify-center rounded-full text-ink/60 hover:bg-wash hover:text-ink focus-visible:outline-2 focus-visible:outline-navy"
                >
                    <X className="size-4" aria-hidden="true" />
                    <span className="sr-only">Tutup petunjuk</span>
                </button>
            </div>

            <div
                className={cn(
                    dasar,
                    tampil,
                    'right-3 bottom-[5rem] sm:right-5 sm:bottom-[5.5rem]',
                )}
            >
                <p className="font-semibold text-navy">Tanya Desa</p>
                <p className="mt-0.5">
                    Asisten yang menjawab pertanyaan tentang layanan,
                    pengumuman, agenda, dan potensi desa.
                </p>
                <span aria-hidden="true" className={cn(panah, 'right-6')} />
                <button
                    type="button"
                    onClick={tutup}
                    className="absolute top-1.5 right-1.5 inline-flex size-7 items-center justify-center rounded-full text-ink/60 hover:bg-wash hover:text-ink focus-visible:outline-2 focus-visible:outline-navy"
                >
                    <X className="size-4" aria-hidden="true" />
                    <span className="sr-only">Tutup petunjuk</span>
                </button>
            </div>
        </div>
    );
}
