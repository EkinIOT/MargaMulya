import { src } from '@/components/home/photo';
import type { ImageKey } from '@/data/homepage';

/** Gambar kecil untuk tabel admin: foto unggahan (alamat /media) atau foto bawaan. */
export function FotoMini({
    foto,
    gambar,
}: {
    foto: string | null;
    gambar: string | null;
}) {
    const alamat = foto ?? (gambar ? src(gambar as ImageKey) : null);

    if (!alamat) {
        return (
            <span className="flex aspect-[4/3] w-20 items-center justify-center rounded-md border border-dashed bg-muted px-1 text-center text-xs text-muted-foreground">
                Belum ada foto
            </span>
        );
    }

    return (
        <img
            src={alamat}
            alt=""
            loading="lazy"
            className="aspect-[4/3] w-20 rounded-md border object-cover"
        />
    );
}
