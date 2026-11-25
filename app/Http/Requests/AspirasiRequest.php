<?php

namespace App\Http\Requests;

use App\Models\Aspirasi;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AspirasiRequest extends FormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'nama' => ['nullable', 'string', 'max:100'],
            'kontak' => ['nullable', 'string', 'max:100'],
            'kategori' => ['required', 'string', Rule::in(Aspirasi::KATEGORI)],
            'pesan' => ['required', 'string', 'min:10', 'max:2000'],
            // Kolom jebakan untuk bot. Pengunjung manusia tidak melihatnya.
            'website' => ['nullable', 'string'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'kategori.required' => 'Pilih salah satu kategori.',
            'kategori.in' => 'Kategori tidak dikenali.',
            'pesan.required' => 'Pesan belum diisi.',
            'pesan.min' => 'Pesan terlalu singkat. Tulis minimal 10 karakter.',
            'pesan.max' => 'Pesan terlalu panjang. Maksimal 2.000 karakter.',
            'nama.max' => 'Nama maksimal 100 karakter.',
            'kontak.max' => 'Kontak maksimal 100 karakter.',
        ];
    }
}
