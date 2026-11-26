import { useState } from 'react';
import { cn } from '@/lib/utils';
import {
    bacaUkuran,
    simpanUkuran,
    UKURAN_ADMIN,
    type UkuranAdmin,
} from '@/lib/ukuran-admin';

const LABEL: Record<UkuranAdmin, { nama: string; kelas: string }> = {
    sedang: { nama: 'Sedang', kelas: 'text-sm' },
    besar: { nama: 'Besar', kelas: 'text-lg' },
    terbesar: { nama: 'Sangat besar', kelas: 'text-2xl' },
};

/** Pilihan ukuran teks halaman admin. Tersimpan per browser. */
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
            className="px-2 pb-1 group-data-[collapsible=icon]:hidden"
        >
            <p className="mb-1.5 text-xs text-muted-foreground">Ukuran teks</p>
            <div className="grid grid-cols-3 gap-1.5">
                {UKURAN_ADMIN.map((u) => (
                    <button
                        key={u}
                        type="button"
                        onClick={() => pilih(u)}
                        aria-pressed={ukuran === u}
                        aria-label={LABEL[u].nama}
                        className={cn(
                            'flex h-11 items-center justify-center rounded-md border font-semibold transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
                            LABEL[u].kelas,
                            ukuran === u
                                ? 'border-navy bg-navy text-white'
                                : 'border-input bg-background hover:bg-accent',
                        )}
                    >
                        A
                    </button>
                ))}
            </div>
        </div>
    );
}
