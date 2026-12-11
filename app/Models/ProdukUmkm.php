<?php

namespace App\Models;

use App\Models\Concerns\DicatatAktivitas;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

/**
 * @property int $id
 * @property string $nama
 * @property string $kategori
 * @property string|null $usaha
 * @property int|null $harga
 * @property string|null $satuan_harga
 * @property string $deskripsi
 * @property int|null $media_id
 * @property string|null $gambar
 * @property string|null $whatsapp
 * @property bool $unggulan
 * @property int $urutan
 * @property bool $diterbitkan
 * @property bool $data_contoh
 * @property bool $diajukan_warga
 * @property string|null $pengaju_nama
 */
#[Fillable(['nama', 'kategori', 'usaha', 'harga', 'satuan_harga', 'deskripsi', 'media_id', 'gambar', 'whatsapp', 'unggulan', 'urutan', 'diterbitkan', 'data_contoh', 'diajukan_warga', 'pengaju_nama'])]
class ProdukUmkm extends Model
{
    use DicatatAktivitas;

    protected $table = 'produk_umkm';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'harga' => 'integer',
            'unggulan' => 'boolean',
            'urutan' => 'integer',
            'diterbitkan' => 'boolean',
            'data_contoh' => 'boolean',
            'diajukan_warga' => 'boolean',
        ];
    }

    /**
     * Bentuk yang dikirim ke halaman publik.
     *
     * @return array{id: int, name: string, category: string, maker: string|null, price: int|null, priceUnit: string|null, description: string, src: string|null, imageKey: string|null, whatsapp: string|null, featured: bool, isSample: bool}
     */
    public function toPublik(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->nama,
            'category' => $this->kategori,
            'maker' => $this->usaha,
            'price' => $this->harga,
            'priceUnit' => $this->satuan_harga,
            'description' => $this->deskripsi,
            'src' => $this->media_id ? Media::url($this->media_id) : null,
            'imageKey' => $this->media_id ? null : $this->gambar,
            'whatsapp' => $this->whatsapp,
            'featured' => $this->unggulan,
            'isSample' => $this->data_contoh,
        ];
    }

    public function labelLog(): string
    {
        return 'Produk UMKM: '.$this->nama;
    }
}
