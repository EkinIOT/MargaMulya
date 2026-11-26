import { Link, router } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export type KolomTabel<T> = {
    judul: string;
    sel: (baris: T) => ReactNode;
};

/** Lencana status umum: Draf atau Tampil, plus Data Contoh. */
export function StatusLencana({
    diterbitkan,
    dataContoh,
}: {
    diterbitkan: boolean;
    dataContoh?: boolean;
}) {
    return (
        <div className="flex flex-wrap gap-1.5">
            <Badge variant={diterbitkan ? 'default' : 'outline'}>
                {diterbitkan ? 'Tampil' : 'Draf'}
            </Badge>
            {dataContoh && <Badge variant="outline">Data Contoh</Badge>}
        </div>
    );
}

export function tanggalIndonesia(iso: string) {
    return new Date(`${iso}T12:00:00`).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

/** Tabel admin dengan tombol Ubah dan Hapus di setiap baris. */
export function TabelAdmin<T extends { id: number }>({
    baris,
    kolom,
    dasarUrl,
    namaBaris,
    kosong,
}: {
    baris: T[];
    kolom: KolomTabel<T>[];
    /** Contoh: /admin/berita. Ubah di {dasarUrl}/{id}/edit, hapus ke {dasarUrl}/{id}. */
    dasarUrl: string;
    namaBaris: (baris: T) => string;
    kosong: string;
}) {
    if (baris.length === 0) {
        return (
            <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                {kosong}
            </p>
        );
    }

    return (
        <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[40rem] text-left text-sm">
                <thead className="border-b bg-muted/50 text-muted-foreground">
                    <tr>
                        {kolom.map((k) => (
                            <th key={k.judul} className="px-4 py-3 font-medium">
                                {k.judul}
                            </th>
                        ))}
                        <th className="px-4 py-3 text-right font-medium">
                            Aksi
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {baris.map((item) => (
                        <tr key={item.id} className="border-b last:border-0">
                            {kolom.map((k) => (
                                <td key={k.judul} className="px-4 py-3">
                                    {k.sel(item)}
                                </td>
                            ))}
                            <td className="px-4 py-3">
                                <div className="flex justify-end gap-1">
                                    <Button variant="ghost" size="sm" asChild>
                                        <Link
                                            href={`${dasarUrl}/${item.id}/edit`}
                                        >
                                            <Pencil />
                                            Ubah
                                        </Link>
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => {
                                            if (
                                                window.confirm(
                                                    `Hapus "${namaBaris(item)}"? Tindakan ini tidak bisa dibatalkan.`,
                                                )
                                            ) {
                                                router.delete(
                                                    `${dasarUrl}/${item.id}`,
                                                    { preserveScroll: true },
                                                );
                                            }
                                        }}
                                    >
                                        <Trash2 />
                                        Hapus
                                    </Button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
