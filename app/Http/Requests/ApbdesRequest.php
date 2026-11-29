<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class ApbdesRequest extends FormRequest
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
        $baris = [
            'required', 'array', 'min:1', 'max:30',
        ];

        return [
            'tahun' => ['required', 'integer', 'between:2000,2100'],
            'per' => ['required', 'string', 'max:40'],
            'contoh' => ['required', 'boolean'],
            'pendapatan' => $baris,
            'belanja' => $baris,
            'pembiayaan' => $baris,
            '*.*.label' => ['required', 'string', 'max:120'],
            '*.*.anggaran' => ['required', 'numeric', 'min:0', 'max:9999999999999'],
            '*.*.realisasi' => ['required', 'numeric', 'min:0', 'max:9999999999999'],
            'pembiayaan.*.jenis' => ['required', 'in:penerimaan,pengeluaran'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function attributes(): array
    {
        return [
            'per' => 'posisi per tanggal',
            '*.*.label' => 'nama baris',
            '*.*.anggaran' => 'anggaran',
            '*.*.realisasi' => 'realisasi',
        ];
    }
}
