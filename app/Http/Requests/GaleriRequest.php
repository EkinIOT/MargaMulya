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

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'gambar' => ['required', Rule::in(KontenDesa::GAMBAR)],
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
            'gambar.in' => 'Pilih salah satu foto.',
            'kategori.in' => 'Pilih salah satu kategori.',
            'keterangan.required' => 'Keterangan foto belum diisi.',
            'urutan.required' => 'Urutan belum diisi. Isi 0 bila tidak peduli.',
        ];
    }
}
