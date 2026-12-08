import { useLayoutEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Input } from '@/components/ui/input';

const MAKS_DIGIT = 15;

/** "1500000" menjadi "1.500.000". */
function format(digit: string): string {
    return digit.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function ambilDigit(teks: string): string {
    return teks
        .replace(/\D/g, '')
        .slice(0, MAKS_DIGIT)
        .replace(/^0+(?=\d)/, '');
}

type Props = {
    id: string;
    /** Nama kolom yang dikirim ke server. Isinya angka murni tanpa titik. */
    name: string;
    defaultValue?: number | string | null;
    required?: boolean;
    disabled?: boolean;
    'aria-label'?: string;
    className?: string;
    /** Dipanggil dengan angka murni setiap kali isian berubah. */
    onNilai?: (angka: string) => void;
};

/**
 * Kolom nominal rupiah. Yang terlihat diberi titik tiap tiga digit
 * (1.500.000), sedangkan yang dikirim ke server tetap angka murni.
 */
export function InputRupiah({
    id,
    name,
    defaultValue,
    required,
    disabled,
    className,
    onNilai,
    ...sisa
}: Props) {
    const [digit, setDigit] = useState(() =>
        ambilDigit(String(defaultValue ?? '')),
    );
    const ref = useRef<HTMLInputElement>(null);
    // Jumlah digit di kiri kursor, supaya kursor tidak meloncat saat titik ditambah.
    const posisi = useRef<number | null>(null);

    useLayoutEffect(() => {
        const el = ref.current;

        if (!el || posisi.current === null || document.activeElement !== el) {
            return;
        }

        let sisaDigit = posisi.current;
        let idx = 0;

        while (idx < el.value.length && sisaDigit > 0) {
            if (/\d/.test(el.value[idx])) {
                sisaDigit--;
            }

            idx++;
        }

        el.setSelectionRange(idx, idx);
        posisi.current = null;
    }, [digit]);

    function ubah(e: ChangeEvent<HTMLInputElement>) {
        const el = e.target;
        const kursor = el.selectionStart ?? el.value.length;
        const baru = ambilDigit(el.value);

        posisi.current = el.value.slice(0, kursor).replace(/\D/g, '').length;
        setDigit(baru);
        onNilai?.(baru);
    }

    return (
        <>
            <Input
                ref={ref}
                id={id}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={format(digit)}
                onChange={ubah}
                required={required}
                disabled={disabled}
                className={className}
                {...sisa}
            />
            <input
                type="hidden"
                name={name}
                value={digit}
                disabled={disabled}
            />
        </>
    );
}
