<?php

namespace App\Http\Requests;

use App\Support\KontenDesa;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DestinasiWisataRequest extends FormRequest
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
        $kosongJadiNull = ['alamat', 'tautan_peta', 'jam_buka', 'tiket', 'fasilitas', 'aktivitas', 'petunjuk_arah'];
        $data = [
            'media_id' => $this->input('media_id') ?: null,
            'gambar' => $this->input('gambar') ?: null,
        ];

        foreach ($kosongJadiNull as $kolom) {
            $nilai = trim((string) $this->input($kolom));
            $data[$kolom] = $nilai === '' ? null : $nilai;
        }

        foreach (['lintang', 'bujur'] as $kolom) {
            $nilai = str_replace(',', '.', trim((string) $this->input($kolom)));
            $data[$kolom] = $nilai === '' ? null : $nilai;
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
            'kategori' => ['required', Rule::in(KontenDesa::KATEGORI_WISATA)],
            'ringkasan' => ['required', 'string', 'max:200'],
            'deskripsi' => ['required', 'string', 'max:3000'],
            'media_id' => ['nullable', 'integer', 'exists:media,id', 'required_without:gambar'],
            'gambar' => ['nullable', Rule::in(KontenDesa::GAMBAR), 'required_without:media_id'],
            'alamat' => ['nullable', 'string', 'max:200'],
            // Kisaran Indonesia. Menangkap lintang dan bujur yang tertukar.
            'lintang' => ['nullable', 'numeric', 'between:-11.5,6.5', 'required_with:bujur'],
            'bujur' => ['nullable', 'numeric', 'between:94,141.5', 'required_with:lintang'],
            'tautan_peta' => ['nullable', 'url:https', 'max:300'],
            'jam_buka' => ['nullable', 'string', 'max:120'],
            'tiket' => ['nullable', 'string', 'max:120'],
            'fasilitas' => ['nullable', 'string', 'max:1000'],
            'aktivitas' => ['nullable', 'string', 'max:1000'],
            'petunjuk_arah' => ['nullable', 'string', 'max:1000'],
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
            'nama.required' => 'Nama destinasi belum diisi.',
            'kategori.in' => 'Pilih salah satu kategori.',
            'ringkasan.required' => 'Ringkasan belum diisi. Satu kalimat singkat untuk kartu.',
            'deskripsi.required' => 'Deskripsi belum diisi.',
            'media_id.required_without' => 'Unggah foto destinasi atau pilih salah satu foto bawaan.',
            'gambar.required_without' => 'Unggah foto destinasi atau pilih salah satu foto bawaan.',
            'gambar.in' => 'Pilih salah satu foto bawaan.',
            'lintang.numeric' => 'Lintang harus berupa angka, misalnya -6.1234567.',
            'lintang.between' => 'Lintang di luar wilayah Indonesia. Periksa apakah lintang dan bujur tertukar.',
            'lintang.required_with' => 'Isi lintang dan bujur sekaligus, atau kosongkan keduanya.',
            'bujur.numeric' => 'Bujur harus berupa angka, misalnya 106.1234567.',
            'bujur.between' => 'Bujur di luar wilayah Indonesia. Periksa apakah lintang dan bujur tertukar.',
            'bujur.required_with' => 'Isi lintang dan bujur sekaligus, atau kosongkan keduanya.',
            'tautan_peta.url' => 'Tautan peta harus diawali https://.',
            'urutan.required' => 'Urutan belum diisi. Isi 0 bila tidak peduli.',
        ];
    }
}
