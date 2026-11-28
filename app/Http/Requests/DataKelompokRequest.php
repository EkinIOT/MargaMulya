<?php

namespace App\Http\Requests;

use App\Models\DataKelompok;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class DataKelompokRequest extends FormRequest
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
            'kategori' => ['required', 'string', 'max:80'],
            'judul' => ['required', 'string', 'max:150'],
            'satuan' => ['required', 'string', 'max:30'],
            'urutan' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'diterbitkan' => ['boolean'],
            'data_contoh' => ['boolean'],
            'baris' => ['required', 'array', 'min:1', 'max:30'],
            'baris.*.label' => ['required', 'string', 'max:80'],
            'baris.*.nilai' => ['required', 'numeric', 'min:0', 'max:999999999999'],
        ];
    }

    /**
     * Tolak data agama (aturan lomba: tanpa konten SARA).
     *
     * @return array<int, Closure>
     */
    public function after(): array
    {
        return [
            function (Validator $validator) {
                $teks = [
                    'kategori' => (string) $this->input('kategori'),
                    'judul' => (string) $this->input('judul'),
                ];

                foreach ((array) $this->input('baris', []) as $i => $baris) {
                    $teks["baris.$i.label"] = (string) ($baris['label'] ?? '');
                }

                foreach ($teks as $kolom => $nilai) {
                    if (preg_match(DataKelompok::POLA_DILARANG, $nilai)) {
                        $validator->errors()->add($kolom, 'Data agama tidak ditampilkan di situs ini sesuai aturan lomba (hindari konten SARA).');
                    }
                }
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'kategori.required' => 'Kategori belum diisi.',
            'judul.required' => 'Judul grafik belum diisi.',
            'satuan.required' => 'Satuan belum diisi, misalnya jiwa atau orang.',
            'baris.required' => 'Tambahkan minimal satu baris data.',
            'baris.min' => 'Tambahkan minimal satu baris data.',
            'baris.max' => 'Satu grafik maksimal 30 baris.',
            'baris.*.label.required' => 'Ada baris yang namanya belum diisi.',
            'baris.*.nilai.required' => 'Ada baris yang angkanya belum diisi.',
            'baris.*.nilai.numeric' => 'Angka harus berupa bilangan. Gunakan titik untuk desimal.',
            'baris.*.nilai.min' => 'Angka tidak boleh negatif.',
        ];
    }
}
