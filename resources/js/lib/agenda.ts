import type { AgendaItem } from '@/data/homepage';

/** Tanggal hari ini di Jakarta, format ISO (2026-12-06), untuk memisahkan agenda mendatang dan arsip. */
export function hariIni(): string {
    return new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Jakarta',
    }).format(new Date());
}

/** Mendatang urut dari yang terdekat, arsip urut dari yang terbaru. */
export function pisahAgenda(agenda: AgendaItem[]) {
    const today = hariIni();
    const mendatang = agenda
        .filter((item) => item.date >= today)
        .sort((a, b) => a.date.localeCompare(b.date));
    const lalu = agenda
        .filter((item) => item.date < today)
        .sort((a, b) => b.date.localeCompare(a.date));

    return { mendatang, lalu, today };
}
