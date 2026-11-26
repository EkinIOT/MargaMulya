<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Validator;

class ProfilRequest extends FormRequest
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
            'sambutan_naskah' => ['nullable', 'string', 'max:4000'],
            'sambutan_nama' => ['nullable', 'string', 'max:100'],
            'sambutan_data_contoh' => ['boolean'],
            'visi' => ['required', 'string', 'max:500'],
            'visi_data_contoh' => ['boolean'],
            'misi' => ['required', 'string', 'max:2000'],
            'sejarah_naskah' => ['nullable', 'string', 'max:8000'],
            'sejarah_timeline' => ['nullable', 'string', 'max:4000'],
            'perangkat' => ['nullable', 'string', 'max:4000'],
            'jam_pelayanan' => ['nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * Setiap baris catatan sejarah, perangkat, dan jam pelayanan harus punya kolom wajibnya.
     */
    public function after(): array
    {
        return [
            function (Validator $validator) {
                $aturan = [
                    'sejarah_timeline' => [2, 'Tulis: tanggal | judul | sumber (sumber boleh kosong).'],
                    'perangkat' => [2, 'Tulis: kelompok | jabatan | nama (nama boleh kosong).'],
                    'jam_pelayanan' => [2, 'Tulis: hari | jam, misalnya Senin – Jumat | 08.00 – 15.00 WIB.'],
                ];

                foreach ($aturan as $kolom => [$minimal, $pesan]) {
                    foreach (preg_split('/\R/', (string) $this->input($kolom)) ?: [] as $baris) {
                        if (trim($baris) === '') {
                            continue;
                        }

                        $terisi = array_filter(array_map('trim', explode('|', $baris)), fn (string $b) => $b !== '');

                        if (count($terisi) < $minimal) {
                            $validator->errors()->add($kolom, "Baris \"{$baris}\" belum lengkap. {$pesan}");
                            break;
                        }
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
            'visi.required' => 'Visi belum diisi.',
            'misi.required' => 'Misi belum diisi. Tulis satu misi per baris.',
        ];
    }
}
