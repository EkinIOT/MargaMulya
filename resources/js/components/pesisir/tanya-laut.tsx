import { MessageCircleQuestion, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { cn } from '@/lib/utils';
import { Lencana } from './umum';

type Balasan = {
    jawaban: string;
    mode?: string;
    asumsi?: string[];
    keputusan?: { kode: string; label?: string } | null;
};

type Pesan =
    | { id: number; dari: 'warga'; teks: string }
    | {
          id: number;
          dari: 'laut';
          teks: string;
          asumsi?: string[];
          kode?: string;
          label?: string;
      };

const CONTOH = [
    'Apakah besok pagi aman melaut dengan perahu 3 GT?',
    'Kapan rob tertinggi minggu ini?',
    'Kalau mau ke Pulau Laki lusa jam 5 pagi bagaimana?',
];

function xsrfToken() {
    const cocok = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/);

    return cocok ? decodeURIComponent(cocok[1]) : '';
}

export function TanyaLaut({
    perahu,
    zona,
    panjang,
}: {
    perahu?: string;
    zona?: string;
    panjang?: number | null;
}) {
    const [pesan, setPesan] = useState<Pesan[]>([]);
    const [isi, setIsi] = useState('');
    const [menunggu, setMenunggu] = useState(false);
    const [galat, setGalat] = useState<string | null>(null);
    const daftar = useRef<HTMLOListElement>(null);
    const nomor = useRef(0);

    useEffect(() => {
        const el = daftar.current;

        if (el) {
            el.scrollTop = el.scrollHeight;
        }
    }, [pesan, menunggu]);

    async function kirim(teks: string) {
        const bersih = teks.trim();

        if (!bersih || menunggu) {
            return;
        }

        setGalat(null);
        setIsi('');
        setPesan((p) => [
            ...p,
            { id: ++nomor.current, dari: 'warga', teks: bersih },
        ]);
        setMenunggu(true);

        try {
            const res = await fetch('/tanya-laut', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'X-XSRF-TOKEN': xsrfToken(),
                    'X-Requested-With': 'XMLHttpRequest',
                },
                body: JSON.stringify({
                    pesan: bersih,
                    konteks: {
                        perahu: perahu || undefined,
                        zona: zona || undefined,
                        panjang_m: panjang || undefined,
                    },
                }),
            });

            if (!res.ok) {
                throw new Error(String(res.status));
            }

            const data = (await res.json()) as Balasan;

            setPesan((p) => [
                ...p,
                {
                    id: ++nomor.current,
                    dari: 'laut',
                    teks: data.jawaban,
                    asumsi: data.asumsi,
                    kode: data.keputusan?.kode,
                    label: data.keputusan?.label,
                },
            ]);
        } catch {
            setGalat(
                'Tanya Laut sedang tidak bisa menjawab. Coba lagi sebentar, atau pakai form di atas.',
            );
        } finally {
            setMenunggu(false);
        }
    }

    function saatKirim(e: FormEvent) {
        e.preventDefault();
        void kirim(isi);
    }

    return (
        <article
            aria-labelledby="tanya-laut-title"
            className="flex flex-col gap-5 border border-stone bg-white p-5 sm:p-7"
        >
            <header className="flex items-center gap-3">
                <MessageCircleQuestion
                    className="size-5 text-steel"
                    aria-hidden="true"
                />
                <h2
                    id="tanya-laut-title"
                    className="font-display text-[1.375rem] leading-tight font-semibold text-navy"
                >
                    Tanya Laut
                </h2>
            </header>
            <p className="mm-muted -mt-2 max-w-[44rem] text-[1rem] leading-[1.65] text-ink-muted">
                Tulis pertanyaan dengan bahasa sehari-hari. Jenis perahu,
                daerah, dan waktu yang Anda sebut dipakai untuk menilai. Kalau
                tidak disebut, dipakai pilihan di form.
            </p>

            <ol
                ref={daftar}
                aria-live="polite"
                aria-label="Percakapan Tanya Laut"
                className={cn(
                    'flex max-h-[26rem] flex-col gap-3 overflow-y-auto border border-stone bg-wash p-4',
                    pesan.length === 0 && 'hidden',
                )}
            >
                {pesan.map((p) => (
                    <li
                        key={p.id}
                        className={cn(
                            'flex max-w-[85%] flex-col gap-2 px-4 py-3 text-[0.9375rem] leading-[1.6]',
                            p.dari === 'warga'
                                ? 'self-end bg-navy text-white'
                                : 'self-start border border-stone bg-white text-ink',
                        )}
                    >
                        {p.dari === 'laut' && p.kode && p.label && (
                            <div>
                                <Lencana nilai={p.kode} label={p.label} />
                            </div>
                        )}
                        <p className="whitespace-pre-line">{p.teks}</p>
                        {p.dari === 'laut' &&
                            p.asumsi &&
                            p.asumsi.length > 0 && (
                                <p className="mm-muted text-[0.8125rem] text-ink-muted">
                                    Asumsi: {p.asumsi.join('; ')}
                                </p>
                            )}
                    </li>
                ))}
                {menunggu && (
                    <li className="self-start border border-stone bg-white px-4 py-3 text-[0.9375rem] text-ink-muted">
                        Menghitung kondisi laut…
                    </li>
                )}
            </ol>

            {galat && (
                <p role="alert" className="text-[0.9375rem] text-[#9b1c1c]">
                    {galat}
                </p>
            )}

            <div className="flex flex-wrap gap-2">
                {CONTOH.map((c) => (
                    <button
                        key={c}
                        type="button"
                        disabled={menunggu}
                        onClick={() => void kirim(c)}
                        className="min-h-11 border-[1.5px] border-stone bg-white px-3.5 py-2 text-left text-[0.875rem] leading-[1.35] text-ink transition-colors hover:border-navy disabled:opacity-60"
                    >
                        {c}
                    </button>
                ))}
            </div>

            <form onSubmit={saatKirim} className="flex gap-2">
                <label className="sr-only" htmlFor="tanya-laut-input">
                    Pertanyaan untuk Tanya Laut
                </label>
                <input
                    id="tanya-laut-input"
                    value={isi}
                    onChange={(e) => setIsi(e.target.value)}
                    maxLength={500}
                    placeholder="Contoh: besok subuh aman ke Pulau Laki?"
                    className="min-h-12 min-w-0 flex-1 rounded-none border-[1.5px] border-stone bg-white px-3.5 text-[1rem] text-ink focus-visible:border-navy"
                />
                <button
                    type="submit"
                    disabled={menunggu || !isi.trim()}
                    className="inline-flex min-h-12 items-center gap-2 bg-navy px-5 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-steel disabled:opacity-50"
                >
                    <Send className="size-4" aria-hidden="true" />
                    Kirim
                </button>
            </form>
        </article>
    );
}
