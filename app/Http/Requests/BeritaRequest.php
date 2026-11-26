<?php

namespace App\Http\Requests;

use App\Support\KontenDesa;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BeritaRequest extends FormRequest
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
            'kategori' => ['required', Rule::in(KontenDesa::KATEGORI_BERITA)],
            'tanggal' => ['required', 'date'],
            'ringkasan' => ['required', 'string', 'max:300'],
            'isi' => ['required', 'string', 'max:5000'],
            'sumber' => ['required', 'string', 'max:150'],
            'gambar' => ['required', Rule::in(KontenDesa::GAMBAR)],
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
            'kategori.in' => 'Pilih salah satu kategori.',
            'tanggal.required' => 'Tanggal belum diisi.',
            'ringkasan.required' => 'Ringkasan belum diisi.',
            'ringkasan.max' => 'Ringkasan maksimal 300 karakter.',
            'isi.required' => 'Isi berita belum diisi.',
            'isi.max' => 'Isi maksimal 5.000 karakter.',
            'sumber.required' => 'Sumber berita belum diisi.',
            'gambar.in' => 'Pilih salah satu gambar.',
        ];
    }
}
