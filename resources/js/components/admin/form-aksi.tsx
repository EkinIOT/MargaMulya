import { Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

/** Tombol Simpan dan Batal di bawah formulir admin. */
export function FormAksi({
    processing,
    batalHref,
}: {
    processing: boolean;
    batalHref: string;
}) {
    return (
        <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" disabled={processing}>
                {processing && <Spinner />}
                Simpan
            </Button>
            <Button variant="ghost" asChild>
                <Link href={batalHref}>Batal</Link>
            </Button>
        </div>
    );
}
