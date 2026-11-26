export const UKURAN_ADMIN = ['sedang', 'besar', 'terbesar'] as const;
export type UkuranAdmin = (typeof UKURAN_ADMIN)[number];

const KUNCI = 'mm-admin-ukuran';
export const UKURAN_BAWAAN: UkuranAdmin = 'besar';

export function bacaUkuran(): UkuranAdmin {
    try {
        const nilai = window.localStorage.getItem(KUNCI);

        return UKURAN_ADMIN.find((u) => u === nilai) ?? UKURAN_BAWAAN;
    } catch {
        return UKURAN_BAWAAN;
    }
}

/** Pasang kelas ukuran di <html>. Dipakai juga untuk membersihkan (null). */
export function terapkanUkuran(ukuran: UkuranAdmin | null): void {
    const html = document.documentElement;

    UKURAN_ADMIN.forEach((u) => html.classList.remove(`mm-admin-${u}`));
    html.classList.toggle('mm-admin', ukuran !== null);

    if (ukuran) {
        html.classList.add(`mm-admin-${ukuran}`);
    }
}

export function simpanUkuran(ukuran: UkuranAdmin): void {
    terapkanUkuran(ukuran);

    try {
        window.localStorage.setItem(KUNCI, ukuran);
    } catch {
        // Abaikan. Ukuran tetap berlaku sampai halaman ditutup.
    }
}
