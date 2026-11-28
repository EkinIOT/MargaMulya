import { Trash2, Upload, UserRound } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { kompresFoto, unggahFoto } from '@/lib/kompres-foto';

/** Satu foto orang: unggah (dikecilkan di browser), ganti, atau hapus. Mengabarkan id foto lewat onUbah. */
export function UnggahPotret({
    mediaId,
    onUbah,
    label,
    ukuran = 'size-20',
}: {
    mediaId: number | null;
    onUbah: (id: number | null) => void;
    label: string;
    ukuran?: string;
}) {
    const [sedangUnggah, setSedangUnggah] = useState(false);
    const [pesan, setPesan] = useState<string | null>(null);
    const berkas = useRef<HTMLInputElement>(null);

    async function unggah(daftar: FileList | null) {
        const satu = daftar?.[0];

        if (!satu) {
            return;
        }

        setPesan(null);
        setSedangUnggah(true);

        try {
            const hasil = await unggahFoto(await kompresFoto(satu));
            onUbah(hasil.id);
        } catch (e) {
            setPesan(e instanceof Error ? e.message : 'Foto gagal diunggah.');
        } finally {
            setSedangUnggah(false);

            if (berkas.current) {
                berkas.current.value = '';
            }
        }
    }

    return (
        <div className="flex items-center gap-3">
            <div
                className={`${ukuran} flex shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted text-muted-foreground`}
            >
                {mediaId ? (
                    <img
                        src={`/media/${mediaId}`}
                        alt={label}
                        className="size-full object-cover"
                    />
                ) : (
                    <UserRound className="size-1/2" aria-hidden="true" />
                )}
            </div>
            <div className="grid gap-1">
                <div className="flex flex-wrap gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={sedangUnggah}
                        onClick={() => berkas.current?.click()}
                    >
                        <Upload />
                        {sedangUnggah
                            ? 'Mengunggah...'
                            : mediaId
                              ? 'Ganti foto'
                              : 'Unggah foto'}
                    </Button>
                    {mediaId && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => onUbah(null)}
                        >
                            <Trash2 />
                            Hapus
                        </Button>
                    )}
                    <input
                        ref={berkas}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        tabIndex={-1}
                        aria-label={`Pilih berkas foto: ${label}`}
                        onChange={(e) => void unggah(e.target.files)}
                    />
                </div>
                {pesan && (
                    <p role="alert" className="text-sm text-destructive">
                        {pesan}
                    </p>
                )}
            </div>
        </div>
    );
}
