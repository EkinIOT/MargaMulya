import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

/** Tombol Simpan dan Batal di bawah formulir admin. */
export function FormAksi({
    processing,
    batalHref,
    lengket = false,
    catatan,
}: {
    processing: boolean;
    batalHref: string;
    /** Bilah menempel di bawah layar, supaya Simpan selalu terjangkau. */
    lengket?: boolean;
    catatan?: string;
}) {
    return (
        <div
            className={
                lengket
                    ? 'sticky bottom-0 z-20 col-span-full -mx-4 flex flex-wrap items-center gap-3 border-t bg-background/95 px-4 py-3 backdrop-blur md:-mx-6 md:px-6'
                    : 'flex flex-wrap items-center gap-3'
            }
        >
            <Button type="submit" disabled={processing}>
                {processing && <Spinner />}
                Simpan
            </Button>
            <Button variant="ghost" asChild>
                <Link href={batalHref}>Batal</Link>
            </Button>
            {catatan && (
                <p className="text-sm text-muted-foreground">{catatan}</p>
            )}
        </div>
    );
}
