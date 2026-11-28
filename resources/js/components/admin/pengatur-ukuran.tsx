import { useState } from 'react';
import { cn } from '@/lib/utils';
import {
    bacaUkuran,
    simpanUkuran,
    UKURAN_ADMIN,
    type UkuranAdmin,
} from '@/lib/ukuran-admin';

const LABEL: Record<UkuranAdmin, { nama: string; kelas: string }> = {
    sedang: { nama: 'Teks sedang', kelas: 'text-[0.8125rem]' },
    besar: { nama: 'Teks besar', kelas: 'text-[1rem]' },
    terbesar: { nama: 'Teks sangat besar', kelas: 'text-[1.25rem]' },
};

/** Pilihan ukuran teks halaman admin, di pojok kanan header. Tersimpan per browser. */
export function PengaturUkuran() {
    const [ukuran, setUkuran] = useState<UkuranAdmin>(bacaUkuran);

    function pilih(baru: UkuranAdmin) {
        setUkuran(baru);
        simpanUkuran(baru);
    }

    return (
        <div
            role="group"
            aria-label="Ukuran teks"
            className="flex shrink-0 items-center gap-2"
        >
            <span className="hidden text-xs text-muted-foreground lg:inline">
                Ukuran teks
            </span>
            <div className="flex overflow-hidden rounded-md border border-input">
                {UKURAN_ADMIN.map((u) => (
                    <button
                        key={u}
                        type="button"
                        onClick={() => pilih(u)}
                        aria-pressed={ukuran === u}
                        aria-label={LABEL[u].nama}
                        title={LABEL[u].nama}
                        className={cn(
                            'flex h-10 w-10 items-center justify-center font-semibold transition-colors focus-visible:z-10 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                            LABEL[u].kelas,
                            ukuran === u
                                ? 'bg-navy text-white'
                                : 'bg-background hover:bg-accent',
                        )}
                    >
                        A
                    </button>
                ))}
            </div>
        </div>
    );
}
