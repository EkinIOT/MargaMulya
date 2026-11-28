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

const dua = (n: number) => String(n).padStart(2, '0');

/**
 * Tautan "Tambah ke Google Kalender". Jam diambil dari teks jam kegiatan bila
 * polanya jelas (contoh "07.00 - 10.00 WIB"). Bila tidak jelas, kegiatan
 * dicatat sebagai kegiatan seharian supaya tidak ada jam yang dikarang.
 */
export function tautanKalender(item: AgendaItem): string {
    const tanggal = item.date.replaceAll('-', '');
    let dates = '';
    const jam = item.time?.match(
        /(\d{1,2})[.:](\d{2})\s*[-–]\s*(\d{1,2})[.:](\d{2})/,
    );

    if (jam) {
        dates = `${tanggal}T${dua(+jam[1])}${jam[2]}00/${tanggal}T${dua(+jam[3])}${jam[4]}00`;
    } else {
        const besok = new Date(`${item.date}T12:00:00Z`);
        besok.setUTCDate(besok.getUTCDate() + 1);
        dates = `${tanggal}/${besok.toISOString().slice(0, 10).replaceAll('-', '')}`;
    }

    const parameter = new URLSearchParams({
        action: 'TEMPLATE',
        text: item.title,
        dates,
        ctz: 'Asia/Jakarta',
        location: item.place,
        details: 'Agenda Desa Marga Mulya.',
    });

    return `https://calendar.google.com/calendar/render?${parameter.toString()}`;
}
