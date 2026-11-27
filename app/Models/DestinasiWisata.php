<?php

namespace App\Models;

use App\Support\KontenDesa;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $nama
 * @property string $kategori
 * @property string $ringkasan
 * @property string $deskripsi
 * @property int|null $media_id
 * @property string|null $gambar
 * @property string|null $alamat
 * @property string|null $lintang
 * @property string|null $bujur
 * @property string|null $tautan_peta
 * @property string|null $jam_buka
 * @property string|null $tiket
 * @property string|null $fasilitas
 * @property string|null $aktivitas
 * @property string|null $petunjuk_arah
 * @property int $urutan
 * @property bool $diterbitkan
 * @property bool $data_contoh
 */
#[Fillable(['nama', 'kategori', 'ringkasan', 'deskripsi', 'media_id', 'gambar', 'alamat', 'lintang', 'bujur', 'tautan_peta', 'jam_buka', 'tiket', 'fasilitas', 'aktivitas', 'petunjuk_arah', 'urutan', 'diterbitkan', 'data_contoh'])]
class DestinasiWisata extends Model
{
    protected $table = 'destinasi_wisata';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'urutan' => 'integer',
            'diterbitkan' => 'boolean',
            'data_contoh' => 'boolean',
        ];
    }

    /**
     * Bentuk yang dikirim ke halaman publik. Koordinat null bila belum diisi admin.
     *
     * @return array<string, mixed>
     */
    public function toPublik(): array
    {
        $ada = $this->lintang !== null && $this->bujur !== null;

        return [
            'id' => $this->id,
            'name' => $this->nama,
            'category' => $this->kategori,
            'summary' => $this->ringkasan,
            'paragraphs' => KontenDesa::paragraf($this->deskripsi),
            'src' => $this->media_id ? Media::url($this->media_id) : null,
            'imageKey' => $this->media_id ? null : $this->gambar,
            'address' => $this->alamat,
            'lat' => $ada ? (float) $this->lintang : null,
            'lng' => $ada ? (float) $this->bujur : null,
            'mapUrl' => $this->tautan_peta,
            'hours' => $this->jam_buka,
            'ticket' => $this->tiket,
            'facilities' => self::baris($this->fasilitas),
            'activities' => self::baris($this->aktivitas),
            'directions' => $this->petunjuk_arah ? KontenDesa::paragraf($this->petunjuk_arah) : [],
            'isSample' => $this->data_contoh,
        ];
    }

    /**
     * Pecah teks per baris menjadi daftar, buang baris kosong.
     *
     * @return list<string>
     */
    public static function baris(?string $teks): array
    {
        if ($teks === null) {
            return [];
        }

        $baris = preg_split('/\R/', $teks) ?: [];

        return array_values(array_filter(array_map('trim', $baris), fn (string $b) => $b !== ''));
    }
}
