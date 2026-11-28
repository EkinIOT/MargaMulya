import { ImagePlus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { src as srcBawaan } from '@/components/home/photo';
import { Button } from '@/components/ui/button';
import { images } from '@/data/homepage';
import type { ImageKey } from '@/data/homepage';
import { kompresFoto, unggahFoto } from '@/lib/kompres-foto';

const selectClass =
    'h-9 w-full rounded-md border border-input bg-transparent px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm';

/**
 * Satu foto untuk produk atau destinasi: unggah foto sendiri (dikecilkan di browser, disimpan
 * di /admin/media) atau pilih dari koleksi foto situs. Mengirim `media_id` dan `gambar`.
 */
export function PilihFoto({
    mediaIdAwal,
    gambarAwal,
    onUbah,
}: {
    mediaIdAwal: number | null;
    gambarAwal: string | null;
    /** Dipanggil saat foto berubah, untuk pratinjau di halaman formulir. */
    onUbah?: (foto: { src: string | null; imageKey: ImageKey | null }) => void;
}) {
    const [mediaId, setMediaId] = useState<number | null>(mediaIdAwal);
    const [gambar, setGambar] = useState<string>(
        mediaIdAwal ? '' : (gambarAwal ?? ''),
    );
    const [sedangUnggah, setSedangUnggah] = useState(false);
    const [pesan, setPesan] = useState<string | null>(null);
    const berkas = useRef<HTMLInputElement>(null);

    const tampil = mediaId
        ? `/media/${mediaId}`
        : gambar
          ? srcBawaan(gambar as ImageKey)
          : null;

    useEffect(() => {
        onUbah?.({
            src: mediaId ? `/media/${mediaId}` : null,
            imageKey: !mediaId && gambar ? (gambar as ImageKey) : null,
        });
        // Hanya saat pilihan foto berubah.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mediaId, gambar]);

    async function unggah(daftar: FileList | null) {
        const satu = daftar?.[0];

        if (!satu) {
            return;
        }

        setPesan(null);
        setSedangUnggah(true);

        try {
            const hasil = await unggahFoto(await kompresFoto(satu));
            setMediaId(hasil.id);
            setGambar('');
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
        <div className="grid gap-3">
            <input type="hidden" name="media_id" value={mediaId ?? ''} />
            <input type="hidden" name="gambar" value={gambar} />

            <div className="flex flex-wrap items-start gap-4">
                <div className="flex aspect-[4/3] w-48 items-center justify-center overflow-hidden rounded-md border bg-muted text-sm text-muted-foreground">
                    {tampil ? (
                        <img
                            src={tampil}
                            alt="Foto terpilih"
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        'Belum ada foto'
                    )}
                </div>
                <div className="grid flex-1 gap-3 sm:min-w-64">
                    <div>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={sedangUnggah}
                            onClick={() => berkas.current?.click()}
                        >
                            <ImagePlus />
                            {sedangUnggah ? 'Mengunggah...' : 'Unggah foto'}
                        </Button>
                        <input
                            ref={berkas}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="sr-only"
                            tabIndex={-1}
                            onChange={(e) => void unggah(e.target.files)}
                        />
                    </div>
                    <div className="grid gap-1.5">
                        <label
                            htmlFor="foto-bawaan"
                            className="text-sm font-medium"
                        >
                            Atau pilih foto bawaan situs
                        </label>
                        <select
                            id="foto-bawaan"
                            value={gambar}
                            onChange={(e) => {
                                setGambar(e.target.value);
                                setMediaId(null);
                            }}
                            className={selectClass}
                        >
                            <option value="">Pilih foto bawaan...</option>
                            {(Object.keys(images) as ImageKey[]).map((k) => (
                                <option key={k} value={k}>
                                    {images[k].alt}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>
            {pesan && (
                <p role="alert" className="text-sm text-destructive">
                    {pesan}
                </p>
            )}
            <p className="text-sm text-muted-foreground">
                Foto JPG, PNG, atau WebP. Ukurannya dikecilkan otomatis. Pakai
                foto milik sendiri atau yang sudah ada izinnya. Foto bawaan
                tampil dengan tanda &quot;Foto ilustrasi&quot;.
            </p>
        </div>
    );
}
