<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class ZonaRobRequest extends FormRequest
{
    /**
     * Akses dijaga middleware admin pada route.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Batas zona dikirim sebagai teks JSON dari peta gambar. Isian kosong disimpan sebagai null.
     */
    protected function prepareForValidation(): void
    {
        $data = [];
        $poligon = $this->input('poligon');

        if (is_string($poligon)) {
            $data['poligon'] = json_decode($poligon, true) ?: [];
        }

        foreach (['keterangan', 'dasar_ambang'] as $kolom) {
            $nilai = trim((string) $this->input($kolom));
            $data[$kolom] = $nilai === '' ? null : $nilai;
        }

        $ambang = str_replace(',', '.', trim((string) $this->input('ambang_msl_m')));
        $data['ambang_msl_m'] = $ambang === '' ? null : $ambang;

        $this->merge($data);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'nama' => ['required', 'string', 'max:120'],
            'keterangan' => ['nullable', 'string', 'max:300'],
            'poligon' => ['required', 'array', 'min:3', 'max:60'],
            'poligon.*' => ['array', 'size:2'],
            'poligon.*.0' => ['numeric', 'between:-11.5,6.5'],
            'poligon.*.1' => ['numeric', 'between:94,141.5'],
            // Rentang sama dengan ambang desa di pengaturan pesisir.
            'ambang_msl_m' => ['nullable', 'numeric', 'between:-3,5'],
            'dasar_ambang' => ['nullable', 'string', 'max:300', 'required_with:ambang_msl_m'],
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
            'nama.required' => 'Nama zona belum diisi, misalnya nama RW atau blok.',
            'poligon.required' => 'Gambar batas zona di peta: klik minimal tiga titik.',
            'poligon.min' => 'Batas zona butuh minimal tiga titik.',
            'poligon.array' => 'Batas zona tidak terbaca. Gambar ulang di peta.',
            'poligon.*.between' => 'Ada titik batas zona di luar wilayah Indonesia.',
            'ambang_msl_m.numeric' => 'Ambang harus berupa angka dalam meter, misalnya 0.72.',
            'ambang_msl_m.between' => 'Ambang di luar kisaran yang masuk akal (-3 sampai 5 meter).',
            'dasar_ambang.required_with' => 'Tulis dasar angka ambang: kejadian apa, kapan, dan siapa yang mencatat.',
            'urutan.required' => 'Urutan belum diisi. Isi 0 bila tidak peduli.',
        ];
    }
}
