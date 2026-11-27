<?php

namespace App\Http\Requests;

use App\Support\KontenDesa;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProdukUmkmRequest extends FormRequest
{
    /**
     * Akses dijaga middleware admin pada route.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Nomor WhatsApp ditulis warga dengan banyak cara (0812-..., +62 812 ...).
     * Disimpan seragam: hanya angka, awalan 62.
     */
    protected function prepareForValidation(): void
    {
        $nomor = preg_replace('/\D+/', '', (string) $this->input('whatsapp')) ?? '';

        if (str_starts_with($nomor, '0')) {
            $nomor = '62'.substr($nomor, 1);
        }

        $this->merge([
            'whatsapp' => $nomor === '' ? null : $nomor,
            'media_id' => $this->input('media_id') ?: null,
            'gambar' => $this->input('gambar') ?: null,
            'harga' => $this->input('harga') === '' ? null : $this->input('harga'),
            'satuan_harga' => $this->input('satuan_harga') === '' ? null : $this->input('satuan_harga'),
            'usaha' => $this->input('usaha') === '' ? null : $this->input('usaha'),
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'nama' => ['required', 'string', 'max:120'],
            'kategori' => ['required', Rule::in(KontenDesa::KATEGORI_PRODUK)],
            'usaha' => ['nullable', 'string', 'max:120'],
            'harga' => ['nullable', 'integer', 'min:0', 'max:100000000'],
            'satuan_harga' => ['nullable', 'string', 'max:30'],
            'deskripsi' => ['required', 'string', 'max:600'],
            'media_id' => ['nullable', 'integer', 'exists:media,id', 'required_without:gambar'],
            'gambar' => ['nullable', Rule::in(KontenDesa::GAMBAR), 'required_without:media_id'],
            'whatsapp' => ['nullable', 'regex:/^62[0-9]{8,13}$/'],
            'unggulan' => ['boolean'],
            'urutan' => ['required', 'integer', 'min:0', 'max:9999'],
            'diterbitkan' => ['boolean'],
            'data_contoh' => ['boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'nama.required' => 'Nama produk belum diisi.',
            'kategori.in' => 'Pilih salah satu kategori.',
            'harga.integer' => 'Harga ditulis dengan angka saja, tanpa titik atau Rp.',
            'deskripsi.required' => 'Deskripsi produk belum diisi.',
            'deskripsi.max' => 'Deskripsi terlalu panjang. Maksimal 600 huruf.',
            'media_id.required_without' => 'Unggah foto produk atau pilih salah satu foto bawaan.',
            'gambar.required_without' => 'Unggah foto produk atau pilih salah satu foto bawaan.',
            'gambar.in' => 'Pilih salah satu foto bawaan.',
            'whatsapp.regex' => 'Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.',
            'urutan.required' => 'Urutan belum diisi. Isi 0 bila tidak peduli.',
        ];
    }
}
