<?php

namespace App\Http\Requests;

use App\Models\Kegiatan;
use App\Support\KontenDesa;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class KegiatanRequest extends FormRequest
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
            'bidang' => ['required', Rule::in(Kegiatan::BIDANG)],
            'lokasi' => ['nullable', 'string', 'max:150'],
            'deskripsi' => ['nullable', 'string', 'max:2000'],
            'sumber_dana' => ['nullable', 'string', 'max:100'],
            'anggaran' => ['required', 'integer', 'min:0', 'max:999999999999'],
            'realisasi' => ['required', 'integer', 'min:0', 'lte:anggaran'],
            'status' => ['required', Rule::in(Kegiatan::STATUS)],
            'mulai' => ['nullable', 'date'],
            'selesai' => ['nullable', 'date', 'after_or_equal:mulai'],
            'diterbitkan' => ['boolean'],
            'data_contoh' => ['boolean'],
            'foto' => ['nullable', 'array', 'max:12'],
            'foto.*.tahap' => ['required', Rule::in(Kegiatan::TAHAP)],
            'foto.*.media_id' => ['nullable', 'integer', 'exists:media,id'],
            'foto.*.gambar' => ['nullable', Rule::in(KontenDesa::GAMBAR)],
            'foto.*.keterangan' => ['nullable', 'string', 'max:150'],
            'foto.*.tanggal' => ['nullable', 'date'],
        ];
    }

    /**
     * Setiap foto harus berisi unggahan atau gambar bawaan.
     *
     * @return array<int, Closure>
     */
    public function after(): array
    {
        return [
            function (Validator $validator) {
                foreach ((array) $this->input('foto', []) as $i => $foto) {
                    if (blank($foto['media_id'] ?? null) && blank($foto['gambar'] ?? null)) {
                        $validator->errors()->add("foto.$i", 'Salah satu foto belum diunggah. Unggah fotonya atau hapus barisnya.');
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
            'judul.required' => 'Nama kegiatan belum diisi.',
            'bidang.in' => 'Pilih salah satu bidang.',
            'anggaran.required' => 'Anggaran belum diisi. Isi 0 bila belum ada.',
            'anggaran.integer' => 'Anggaran harus berupa angka bulat tanpa titik atau koma.',
            'realisasi.required' => 'Realisasi belum diisi. Isi 0 bila belum ada.',
            'realisasi.integer' => 'Realisasi harus berupa angka bulat tanpa titik atau koma.',
            'realisasi.lte' => 'Realisasi tidak boleh lebih besar dari anggaran.',
            'selesai.after_or_equal' => 'Tanggal selesai tidak boleh sebelum tanggal mulai.',
            'foto.max' => 'Foto dokumentasi maksimal 12 per kegiatan.',
            'foto.*.media_id.exists' => 'Foto yang diunggah tidak ditemukan. Unggah ulang fotonya.',
        ];
    }
}
