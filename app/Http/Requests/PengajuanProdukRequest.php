<?php

namespace App\Http\Requests;

use App\Support\KontenDesa;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/** Pengajuan produk UMKM oleh warga dari halaman publik UMKM Desa. */
class PengajuanProdukRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $nomor = preg_replace('/\D+/', '', (string) $this->input('whatsapp')) ?? '';

        if (str_starts_with($nomor, '0')) {
            $nomor = '62'.substr($nomor, 1);
        }

        // Warga sering menulis harga "15.000" atau "Rp15.000".
        $harga = preg_replace('/\D+/', '', (string) $this->input('harga')) ?? '';

        $this->merge([
            'whatsapp' => $nomor === '' ? null : $nomor,
            'harga' => $harga === '' ? null : $harga,
            'satuan_harga' => trim((string) $this->input('satuan_harga')) ?: null,
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'pengaju_nama' => ['required', 'string', 'max:100'],
            'usaha' => ['required', 'string', 'max:120'],
            'nama' => ['required', 'string', 'max:120'],
            'kategori' => ['required', Rule::in(KontenDesa::KATEGORI_PRODUK)],
            'harga' => ['nullable', 'integer', 'min:0', 'max:100000000'],
            'satuan_harga' => ['nullable', 'string', 'max:30'],
            'deskripsi' => ['required', 'string', 'min:10', 'max:600'],
            'whatsapp' => ['required', 'regex:/^62[0-9]{8,13}$/'],
            'foto' => ['required', 'file', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
            'setuju' => ['accepted'],
            // Kolom jebakan untuk bot.
            'website' => ['nullable', 'string'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'pengaju_nama.required' => 'Nama pemilik belum diisi.',
            'usaha.required' => 'Nama usaha belum diisi.',
            'nama.required' => 'Nama produk belum diisi.',
            'kategori.required' => 'Pilih salah satu kategori.',
            'kategori.in' => 'Pilih salah satu kategori.',
            'harga.integer' => 'Harga ditulis dengan angka saja.',
            'deskripsi.required' => 'Ceritakan produknya secara singkat.',
            'deskripsi.min' => 'Deskripsi terlalu singkat. Tulis minimal 10 karakter.',
            'deskripsi.max' => 'Deskripsi terlalu panjang. Maksimal 600 karakter.',
            'whatsapp.required' => 'Nomor WhatsApp belum diisi. Pembeli memesan lewat nomor ini.',
            'whatsapp.regex' => 'Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.',
            'foto.required' => 'Tambahkan satu foto produk.',
            'foto.mimes' => 'Foto harus berformat JPG, PNG, atau WebP.',
            'foto.max' => 'Ukuran foto maksimal 3 MB.',
            'foto.uploaded' => 'Foto gagal diunggah. Coba foto yang lebih kecil.',
            'setuju.accepted' => 'Centang persetujuan agar produk boleh ditampilkan.',
        ];
    }
}
