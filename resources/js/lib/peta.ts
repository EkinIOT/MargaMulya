import type { Destinasi } from '@/types/potensi';

/** Tautan Google Maps untuk destinasi: titik bila ada, lalu tautan admin, lalu pencarian nama. */
export function tautanGoogleMaps(
    d: Pick<Destinasi, 'name' | 'address' | 'lat' | 'lng' | 'mapUrl'>,
): string {
    if (d.lat !== null && d.lng !== null) {
        return `https://www.google.com/maps/search/?api=1&query=${d.lat},${d.lng}`;
    }

    if (d.mapUrl) {
        return d.mapUrl;
    }

    const kueri = `${d.name} ${d.address ?? 'Desa Marga Mulya, Mauk, Tangerang'}`;

    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(kueri)}`;
}

/** Petunjuk rute di Google Maps. Hanya ada bila titik destinasi sudah diisi. */
export function tautanRute(d: Pick<Destinasi, 'lat' | 'lng'>): string | null {
    if (d.lat === null || d.lng === null) {
        return null;
    }

    return `https://www.google.com/maps/dir/?api=1&destination=${d.lat},${d.lng}`;
}

export function adaTitik(d: Pick<Destinasi, 'lat' | 'lng'>): boolean {
    return d.lat !== null && d.lng !== null;
}
