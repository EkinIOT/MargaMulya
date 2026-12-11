<?php

namespace App\Models;

use App\Models\Concerns\DicatatAktivitas;
use App\Support\KontenDesa;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

/**
 * @property int $id
 * @property string $judul
 * @property string $slug
 * @property string $kategori
 * @property Carbon $tanggal
 * @property string $ringkasan
 * @property string $isi
 * @property string $sumber
 * @property string $gambar
 * @property bool $diterbitkan
 * @property bool $data_contoh
 */
#[Fillable(['judul', 'kategori', 'tanggal', 'ringkasan', 'isi', 'sumber', 'gambar', 'diterbitkan', 'data_contoh'])]
class Berita extends Model
{
    use DicatatAktivitas;

    protected $table = 'berita';

    protected static function booted(): void
    {
        // Slug dibuat dari judul saat berita dibuat, dan dijaga unik.
        static::creating(function (Berita $berita) {
            $dasar = Str::slug($berita->judul) ?: 'berita';
            $slug = $dasar;
            $nomor = 2;

            while (static::where('slug', $slug)->exists()) {
                $slug = $dasar.'-'.$nomor++;
            }

            $berita->slug = $slug;
        });
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'tanggal' => 'date',
            'diterbitkan' => 'boolean',
            'data_contoh' => 'boolean',
        ];
    }

    /**
     * Bentuk yang dikirim ke halaman publik.
     *
     * @return array<string, mixed>
     */
    public function toPublik(): array
    {
        return [
            'id' => (string) $this->id,
            'slug' => $this->slug,
            'category' => $this->kategori,
            'date' => Carbon::parse($this->tanggal)->settings(['locale' => 'id'])->translatedFormat('j F Y'),
            'title' => $this->judul,
            'excerpt' => $this->ringkasan,
            'body' => KontenDesa::paragraf($this->isi),
            'source' => $this->sumber,
            'image' => $this->gambar,
            'isSample' => $this->data_contoh,
        ];
    }

    public function labelLog(): string
    {
        return 'Berita: '.$this->judul;
    }
}
