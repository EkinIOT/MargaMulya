<?php

namespace App\Http\Controllers\Publik;

use App\Http\Controllers\Controller;
use App\Http\Requests\PengajuanProdukRequest;
use App\Models\Media;
use App\Models\ProdukUmkm;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;

class PengajuanProdukController extends Controller
{
    /**
     * Simpan produk yang diajukan warga. Produk tidak langsung tampil: admin meninjaunya
     * di /admin/produk-umkm lalu mencentang "Tampilkan di situs".
     */
    public function store(PengajuanProdukRequest $request): RedirectResponse
    {
        // Bot yang mengisi kolom jebakan dianggap berhasil tanpa disimpan.
        if (filled($request->input('website'))) {
            return back();
        }

        $berkas = $request->file('foto');
        $mime = (string) $berkas->getMimeType();

        if (! in_array($mime, Media::MIME, true)) {
            return back()->withErrors(['foto' => 'Foto harus berformat JPG, PNG, atau WebP.']);
        }

        $data = $request->safe()->only(['pengaju_nama', 'usaha', 'nama', 'kategori', 'harga', 'satuan_harga', 'deskripsi', 'whatsapp']);

        DB::transaction(function () use ($berkas, $mime, $data) {
            $media = Media::create([
                'nama' => mb_substr($berkas->getClientOriginalName(), 0, 150),
                'mime' => $mime,
                'ukuran' => (int) $berkas->getSize(),
                'isi' => base64_encode((string) file_get_contents($berkas->getRealPath())),
            ]);

            ProdukUmkm::create([
                ...$data,
                'media_id' => $media->id,
                'urutan' => 0,
                'diterbitkan' => false,
                'data_contoh' => false,
                'diajukan_warga' => true,
            ]);
        });

        return back();
    }
}
