import { usePage } from '@inertiajs/react';
import type { KontakDesa } from '@/data/homepage';

/** Kontak desa dari CMS. Selalu ada di halaman publik. */
export function useKontak(): KontakDesa {
    return usePage().props.kontak ?? kontakKosong;
}

const kontakKosong: KontakDesa = {
    address: '',
    whatsapp: null,
    email: null,
    officialWebsite: null,
    officialWebsiteLabel: null,
    socials: [],
};
