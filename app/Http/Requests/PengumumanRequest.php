<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class PengumumanRequest extends FormRequest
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
            'isi' => ['required', 'string', 'max:1000'],
            'tanggal' => ['required', 'date'],
            'penting' => ['boolean'],
            'popup' => ['boolean'],
            'tampil_mulai' => ['nullable', 'date'],
            'tampil_selesai' => ['nullable', 'date', 'after_or_equal:tampil_mulai'],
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
            'judul.max' => 'Judul maksimal 150 karakter.',
            'isi.required' => 'Isi pengumuman belum diisi.',
            'isi.max' => 'Isi maksimal 1.000 karakter. Pop-up dan daftar pengumuman dibuat singkat.',
            'tanggal.required' => 'Tanggal belum diisi.',
            'tanggal.date' => 'Tanggal tidak valid.',
            'tampil_selesai.after_or_equal' => 'Tanggal selesai tidak boleh sebelum tanggal mulai.',
        ];
    }
}
