<?php

namespace App\Http\Requests;

use App\Models\Media;
use Closure;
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
            'sambutan_media_id' => ['nullable', 'integer', 'exists:media,id'],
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
     *
     * @return array<int, Closure>
     */
    public function after(): array
    {
        return [
            // Kolom keempat perangkat adalah id foto di tabel media.
            function (Validator $validator) {
                $ids = [];

                foreach (preg_split('/\R/', (string) $this->input('perangkat')) ?: [] as $baris) {
                    $foto = trim(explode('|', $baris)[3] ?? '');

                    if ($foto === '') {
                        continue;
                    }

                    if (! ctype_digit($foto)) {
                        $validator->errors()->add('perangkat', "Foto pada baris \"{$baris}\" tidak valid. Unggah foto lewat tombol Unggah foto.");

                        return;
                    }

                    $ids[] = (int) $foto;
                }

                if ($ids !== [] && Media::whereIn('id', $ids)->count() !== count(array_unique($ids))) {
                    $validator->errors()->add('perangkat', 'Ada foto perangkat yang sudah tidak tersedia. Unggah ulang fotonya.');
                }
            },
            function (Validator $validator) {
                $aturan = [
                    'sejarah_timeline' => [2, 'Tulis: tanggal | judul | sumber (sumber boleh kosong).'],
                    'perangkat' => [2, 'Tulis: kelompok | jabatan | nama | foto (nama dan foto boleh kosong).'],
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
