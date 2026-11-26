/**
 * Kecilkan foto di browser sebelum diunggah: sisi terpanjang maksimal 1600 px dan
 * berformat JPEG. Foto dari kamera HP yang berukuran beberapa MB menjadi sekitar 200–500 KB,
 * sehingga muat di batas ukuran permintaan Vercel dan tidak memenuhi basis data.
 */
export async function kompresFoto(
    berkas: File,
    sisiMaks = 1600,
    mutu = 0.82,
): Promise<File> {
    const gambar = await createImageBitmap(berkas, {
        imageOrientation: 'from-image',
    });
    const skala = Math.min(1, sisiMaks / Math.max(gambar.width, gambar.height));
    const lebar = Math.round(gambar.width * skala);
    const tinggi = Math.round(gambar.height * skala);

    const kanvas = document.createElement('canvas');
    kanvas.width = lebar;
    kanvas.height = tinggi;

    const konteks = kanvas.getContext('2d');

    if (!konteks) {
        throw new Error('Browser tidak bisa memproses foto.');
    }

    // Latar putih supaya PNG transparan tidak menjadi hitam di JPEG.
    konteks.fillStyle = '#ffffff';
    konteks.fillRect(0, 0, lebar, tinggi);
    konteks.drawImage(gambar, 0, 0, lebar, tinggi);
    gambar.close();

    const blob = await new Promise<Blob | null>((selesai) =>
        kanvas.toBlob(selesai, 'image/jpeg', mutu),
    );

    if (!blob) {
        throw new Error('Foto gagal dikecilkan.');
    }

    const nama = berkas.name.replace(/\.[^.]+$/, '') || 'foto';

    return new File([blob], `${nama}.jpg`, { type: 'image/jpeg' });
}

/** Unggah satu foto ke /admin/media. Mengembalikan id dan alamat fotonya. */
export async function unggahFoto(
    berkas: File,
): Promise<{ id: number; url: string }> {
    const token = decodeURIComponent(
        document.cookie
            .split('; ')
            .find((c) => c.startsWith('XSRF-TOKEN='))
            ?.split('=')[1] ?? '',
    );
    const data = new FormData();
    data.append('berkas', berkas);

    const respons = await fetch('/admin/media', {
        method: 'POST',
        headers: { Accept: 'application/json', 'X-XSRF-TOKEN': token },
        credentials: 'same-origin',
        body: data,
    });

    if (respons.status === 419) {
        throw new Error('Sesi habis. Muat ulang halaman lalu coba lagi.');
    }

    if (!respons.ok) {
        const galat = await respons.json().catch(() => null);

        throw new Error(
            galat?.errors?.berkas?.[0] ??
                galat?.message ??
                'Foto gagal diunggah.',
        );
    }

    return respons.json();
}
