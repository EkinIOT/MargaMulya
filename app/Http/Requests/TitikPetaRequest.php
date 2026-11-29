<?php

namespace App\Http\Requests;

use App\Support\KontenDesa;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TitikPetaRequest extends FormRequest
{
    /**
     * Akses dijaga middleware admin pada route.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Isian kosong disimpan sebagai null. Koordinat boleh memakai koma desimal.
     */
    protected function prepareForValidation(): void
    {
        $data = [];

        foreach (['keterangan', 'alamat', 'jam'] as $kolom) {
            $nilai = trim((string) $this->input($kolom));
            $data[$kolom] = $nilai === '' ? null : $nilai;
        }

        foreach (['lintang', 'bujur'] as $kolom) {
            $data[$kolom] = str_replace(',', '.', trim((string) $this->input($kolom)));
        }

        $this->merge($data);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'nama' => ['required', 'string', 'max:120'],
            'kategori' => ['required', Rule::in(array_keys(KontenDesa::KATEGORI_TITIK_PETA))],
            'keterangan' => ['nullable', 'string', 'max:300'],
            'alamat' => ['nullable', 'string', 'max:200'],
            // Kisaran Indonesia. Menangkap lintang dan bujur yang tertukar.
            'lintang' => ['required', 'numeric', 'between:-11.5,6.5'],
            'bujur' => ['required', 'numeric', 'between:94,141.5'],
            'jam' => ['nullable', 'string', 'max:120'],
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
            'nama.required' => 'Nama tempat belum diisi.',
            'kategori.in' => 'Pilih salah satu kategori.',
            'lintang.required' => 'Tandai lokasinya di peta, atau isi lintang dan bujur. Titik tanpa lokasi tidak bisa tampil.',
            'bujur.required' => 'Tandai lokasinya di peta, atau isi lintang dan bujur. Titik tanpa lokasi tidak bisa tampil.',
            'lintang.numeric' => 'Lintang harus berupa angka, misalnya -6.1234567.',
            'lintang.between' => 'Lintang di luar wilayah Indonesia. Periksa apakah lintang dan bujur tertukar.',
            'bujur.numeric' => 'Bujur harus berupa angka, misalnya 106.1234567.',
            'bujur.between' => 'Bujur di luar wilayah Indonesia. Periksa apakah lintang dan bujur tertukar.',
            'urutan.required' => 'Urutan belum diisi. Isi 0 bila tidak peduli.',
        ];
    }
}
