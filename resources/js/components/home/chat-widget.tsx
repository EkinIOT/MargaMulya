import { useKontak } from '@/hooks/use-kontak';
import { usePage } from '@inertiajs/react';
import { Bot, MessageCircle, Send, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useGulirRingkas } from '@/hooks/use-gulir-ringkas';
import { findKnowledge } from '@/data/chat-knowledge';
import type { KnowledgeEntry } from '@/data/chat-knowledge';
import { cn } from '@/lib/utils';
import { AppLink } from './primitives';

type Message = {
    id: number;
    from: 'warga' | 'bot';
    text: string;
    sources?: { judul: string; tautan: string }[];
};

const suggestions = [
    'Di mana kantor desa?',
    'Bagaimana cara kirim aspirasi?',
    'Info Jejak Hijau',
    'Agenda terdekat',
];

const greeting: Message = {
    id: 0,
    from: 'bot',
    text: 'Halo! Saya Tanya Desa, asisten informasi Desa Marga Mulya. Silakan tanya tentang layanan, pengumuman, agenda, atau potensi desa.',
};

function xsrfToken() {
    const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/);

    return match ? decodeURIComponent(match[1]) : '';
}

/** Jawaban cadangan tanpa AI: ambil bahan yang paling cocok dari isi situs. */
function localAnswer(context: KnowledgeEntry[]): Omit<Message, 'id' | 'from'> {
    if (context.length === 0) {
        return {
            text: 'Maaf, saya belum menemukan jawabannya di situs ini. Silakan sampaikan pertanyaan lewat halaman Kontak supaya dijawab Pemerintah Desa.',
            sources: [{ judul: 'Kontak', tautan: '/kontak' }],
        };
    }

    return {
        text: context[0].isi,
        sources: context
            .slice(0, 2)
            .map(({ judul, tautan }) => ({ judul, tautan })),
    };
}

async function askServer(question: string, context: KnowledgeEntry[]) {
    const response = await fetch('/tanya-desa', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'X-XSRF-TOKEN': xsrfToken(),
            'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
            pertanyaan: question,
            konteks: context.map(({ judul, isi, tautan }) => ({
                judul,
                isi,
                tautan,
            })),
        }),
    });

    if (!response.ok) {
        throw new Error(String(response.status));
    }

    return (await response.json()) as {
        jawaban: string;
        sumber: { judul: string; tautan: string }[];
    };
}

/** Tombol chat di kanan bawah dan panel Tanya Desa. */
export function ChatWidget() {
    const { pengumuman, berita, agenda } = usePage().props;
    const kontak = useKontak();
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([greeting]);
    const [input, setInput] = useState('');
    const [busy, setBusy] = useState(false);
    const listRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const ringkas = useGulirRingkas();
    const nextId = useRef(1);

    useEffect(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
    }, [messages, busy]);

    useEffect(() => {
        if (!open) {
            return;
        }

        inputRef.current?.focus();

        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
                buttonRef.current?.focus();
            }
        };

        document.addEventListener('keydown', onKey);

        return () => document.removeEventListener('keydown', onKey);
    }, [open]);

    const ask = async (question: string) => {
        const text = question.trim();

        if (!text || busy) {
            return;
        }

        setInput('');
        setMessages((list) => [
            ...list,
            { id: nextId.current++, from: 'warga', text },
        ]);
        setBusy(true);

        const context = findKnowledge(text, {
            kontak,
            pengumuman,
            berita,
            agenda,
        });
        let reply: Omit<Message, 'id' | 'from'>;

        try {
            const result = await askServer(text, context);
            reply = { text: result.jawaban, sources: result.sumber };
        } catch {
            reply = localAnswer(context);
        }

        setMessages((list) => [
            ...list,
            { id: nextId.current++, from: 'bot', ...reply },
        ]);
        setBusy(false);
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        void ask(input);
    };

    return (
        <>
            <div
                id="tanya-desa"
                role="dialog"
                aria-label="Tanya Desa"
                hidden={!open}
                data-lenis-prevent
                className="fixed inset-x-3 bottom-3 z-50 flex h-[min(36rem,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-xl border border-stone bg-white shadow-[0_18px_48px_-16px_rgba(25,59,80,0.45)] sm:inset-x-auto sm:right-5 sm:bottom-24 sm:w-[24rem]"
            >
                <div className="flex items-center gap-3 bg-navy px-4 py-3 text-white">
                    <span className="grid size-9 place-items-center rounded-full bg-white/15">
                        <Bot className="size-5" aria-hidden="true" />
                    </span>
                    <div className="flex-1">
                        <p className="font-semibold">Tanya Desa</p>
                        <p className="text-[0.75rem] text-white/80">
                            Asisten informasi Desa Marga Mulya
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            setOpen(false);
                            buttonRef.current?.focus();
                        }}
                        className="grid size-10 place-items-center rounded-md hover:bg-white/15"
                    >
                        <X className="size-5" aria-hidden="true" />
                        <span className="sr-only">Tutup Tanya Desa</span>
                    </button>
                </div>

                <div
                    ref={listRef}
                    aria-live="polite"
                    className="flex flex-1 flex-col gap-3 overflow-y-auto bg-cream px-4 py-4"
                >
                    {messages.map((message) => (
                        <div
                            key={message.id}
                            className={cn(
                                'flex max-w-[85%] flex-col gap-2 rounded-lg px-3.5 py-2.5 text-[0.9375rem] leading-relaxed',
                                message.from === 'warga'
                                    ? 'self-end bg-navy text-white'
                                    : 'self-start border border-stone bg-white text-ink',
                            )}
                        >
                            <p>{message.text}</p>
                            {message.sources && message.sources.length > 0 && (
                                <ul className="flex flex-col gap-1 border-t border-stone pt-2 text-[0.8125rem]">
                                    {message.sources.map((source) => (
                                        <li key={source.tautan + source.judul}>
                                            <AppLink
                                                href={source.tautan}
                                                className="font-semibold text-navy underline underline-offset-2 hover:text-steel"
                                            >
                                                {source.judul}
                                            </AppLink>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    ))}

                    {messages.length === 1 && (
                        <div className="flex flex-wrap gap-2">
                            {suggestions.map((suggestion) => (
                                <button
                                    key={suggestion}
                                    type="button"
                                    onClick={() => void ask(suggestion)}
                                    className="min-h-9 rounded-none border border-navy/40 bg-white px-3 text-[0.8125rem] text-navy transition-colors hover:border-navy hover:bg-tint"
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    )}

                    {busy && (
                        <p className="self-start rounded-lg border border-stone bg-white px-3.5 py-2.5 text-[0.9375rem] text-ink-muted">
                            Sedang mencari jawaban…
                        </p>
                    )}
                </div>

                <form
                    onSubmit={submit}
                    className="flex items-center gap-2 border-t border-stone bg-white p-3"
                >
                    <label htmlFor="tanya-input" className="sr-only">
                        Tulis pertanyaan
                    </label>
                    <input
                        id="tanya-input"
                        ref={inputRef}
                        value={input}
                        onChange={(event) => setInput(event.target.value)}
                        maxLength={500}
                        autoComplete="off"
                        placeholder="Tulis pertanyaan…"
                        className="min-h-11 flex-1 rounded-md border border-stone px-3 text-[0.9375rem] outline-none focus:border-navy"
                    />
                    <button
                        type="submit"
                        disabled={busy || input.trim() === ''}
                        className="grid size-11 place-items-center rounded-md bg-navy text-white transition-colors hover:bg-navy-deep disabled:opacity-50"
                    >
                        <Send className="size-4" aria-hidden="true" />
                        <span className="sr-only">Kirim</span>
                    </button>
                </form>
                <p className="mm-muted bg-white px-4 pb-3 text-[0.6875rem] leading-snug text-ink-muted">
                    Jawaban disusun otomatis dari isi situs ini dan bisa keliru.
                    Untuk urusan resmi, hubungi kantor desa.
                </p>
            </div>

            <button
                ref={buttonRef}
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                aria-controls="tanya-desa"
                data-petunjuk-tombol="tanya-desa"
                className={cn(
                    'fixed right-3 bottom-3 z-50 items-center justify-center gap-2 rounded-full bg-navy px-3 text-white shadow-[0_10px_28px_-10px_rgba(25,59,80,0.6)] ring-2 ring-white transition-colors hover:bg-navy-deep sm:right-5 sm:bottom-5 sm:px-4',
                    open
                        ? 'hidden sm:inline-flex sm:min-h-14'
                        : 'inline-flex min-h-14 min-w-14',
                )}
            >
                {open ? (
                    <X className="size-5" aria-hidden="true" />
                ) : (
                    <MessageCircle className="size-5" aria-hidden="true" />
                )}
                <span
                    className={cn(
                        'font-semibold',
                        ringkas && !open && 'sr-only',
                    )}
                >
                    {open ? 'Tutup' : 'Tanya Desa'}
                </span>
            </button>
        </>
    );
}
