<?php

namespace App\Http\Requests;

use App\Support\KontenDesa;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AgendaRequest extends FormRequest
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
            'judul' => ['required', 'string', 'max:150'],
            'tanggal' => ['required', 'date'],
            'waktu' => ['required', 'string', 'max:60'],
            'tempat' => ['required', 'string', 'max:120'],
            'kategori' => ['required', Rule::in(KontenDesa::KATEGORI_AGENDA)],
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
            'judul.required' => 'Judul belum diisi.',
            'tanggal.required' => 'Tanggal belum diisi.',
            'waktu.required' => 'Waktu belum diisi. Contoh: 08.00 – 11.00 WIB.',
            'tempat.required' => 'Tempat belum diisi.',
            'kategori.in' => 'Pilih salah satu kategori.',
        ];
    }
}
