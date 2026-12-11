<?php

namespace App\Http\Requests;

use App\Support\KontenDesa;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class GaleriRequest extends FormRequest
{
    /**
     * Akses dijaga middleware admin pada route.
     */
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge([
            'media_id' => $this->input('media_id') ?: null,
            'gambar' => $this->input('gambar') ?: null,
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'media_id' => ['nullable', 'integer', 'exists:media,id', 'required_without:gambar'],
            'gambar' => ['nullable', Rule::in(KontenDesa::GAMBAR), 'required_without:media_id'],
            'kategori' => ['required', Rule::in(KontenDesa::KATEGORI_GALERI)],
            'keterangan' => ['required', 'string', 'max:150'],
            'urutan' => ['required', 'integer', 'min:0', 'max:9999'],
            'diterbitkan' => ['boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'media_id.required_without' => 'Unggah foto atau pilih salah satu foto bawaan.',
            'gambar.required_without' => 'Unggah foto atau pilih salah satu foto bawaan.',
            'gambar.in' => 'Pilih salah satu foto bawaan.',
            'kategori.in' => 'Pilih salah satu kategori.',
            'keterangan.required' => 'Keterangan foto belum diisi.',
            'urutan.required' => 'Urutan belum diisi. Isi 0 bila tidak peduli.',
        ];
    }
}
