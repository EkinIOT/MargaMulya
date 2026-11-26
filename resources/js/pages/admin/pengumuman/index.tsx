import { Head, Link, router } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type Baris = {
    id: number;
    judul: string;
    tanggal: string;
    penting: boolean;
    popup: boolean;
    diterbitkan: boolean;
    dataContoh: boolean;
    tampilSekarang: boolean;
};

function tanggalIndonesia(iso: string) {
    return new Date(`${iso}T00:00:00`).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

function hapus(baris: Baris) {
    if (
        window.confirm(
            `Hapus pengumuman "${baris.judul}"? Tindakan ini tidak bisa dibatalkan.`,
        )
    ) {
        router.delete(`/admin/pengumuman/${baris.id}`, {
            preserveScroll: true,
        });
    }
}

export default function PengumumanIndex({ daftar }: { daftar: Baris[] }) {
    return (
        <>
            <Head title="Pengumuman" />
            <div className="p-4 md:p-6">
                <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Pengumuman"
                        description="Tampil di bar Beranda, tab Pengumuman, dan pop-up untuk keadaan darurat."
                    />
                    <Button asChild>
                        <Link href="/admin/pengumuman/create">
                            <Plus />
                            Pengumuman baru
                        </Link>
                    </Button>
                </div>

                {daftar.length === 0 ? (
                    <p className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                        Belum ada pengumuman. Pilih Pengumuman baru untuk
                        membuat yang pertama.
                    </p>
                ) : (
                    <div className="overflow-x-auto rounded-lg border">
                        <table className="w-full min-w-[40rem] text-left text-sm">
                            <thead className="border-b bg-muted/50 text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3 font-medium">
                                        Judul
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Tanggal
                                    </th>
                                    <th className="px-4 py-3 font-medium">
                                        Status
                                    </th>
                                    <th className="px-4 py-3 text-right font-medium">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {daftar.map((baris) => (
                                    <tr
                                        key={baris.id}
                                        className="border-b last:border-0"
                                    >
                                        <td className="px-4 py-3 font-medium">
                                            {baris.judul}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                                            {tanggalIndonesia(baris.tanggal)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex flex-wrap gap-1.5">
                                                {!baris.diterbitkan ? (
                                                    <Badge variant="outline">
                                                        Draf
                                                    </Badge>
                                                ) : baris.tampilSekarang ? (
                                                    <Badge>Tampil</Badge>
                                                ) : (
                                                    <Badge variant="secondary">
                                                        Di luar jadwal
                                                    </Badge>
                                                )}
                                                {baris.penting && (
                                                    <Badge variant="outline">
                                                        Penting
                                                    </Badge>
                                                )}
                                                {baris.popup && (
                                                    <Badge variant="outline">
                                                        Pop-up
                                                    </Badge>
                                                )}
                                                {baris.dataContoh && (
                                                    <Badge variant="outline">
                                                        Data Contoh
                                                    </Badge>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-1">
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    asChild
                                                >
                                                    <Link
                                                        href={`/admin/pengumuman/${baris.id}/edit`}
                                                    >
                                                        <Pencil />
                                                        Ubah
                                                    </Link>
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => hapus(baris)}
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
                )}
            </div>
        </>
    );
}

PengumumanIndex.layout = {
    breadcrumbs: [
        { title: 'Dashboard', href: '/admin' },
        { title: 'Pengumuman', href: '/admin/pengumuman' },
    ],
};
