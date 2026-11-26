import { usePage } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';

/** Menampilkan pesan singkat dari server setelah admin menyimpan sesuatu. */
export function FlashToast() {
    const { pesan } = usePage().props;

    useEffect(() => {
        if (pesan) {
            toast.success(pesan);
        }
    }, [pesan]);

    return null;
}
