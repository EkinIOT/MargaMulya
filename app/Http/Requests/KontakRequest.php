<?php

namespace App\Http\Requests;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class KontakRequest extends FormRequest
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
            'alamat' => ['required', 'string', 'max:200'],
            'whatsapp' => ['nullable', 'regex:/^62\d{8,13}$/'],
            'email' => ['nullable', 'email', 'max:100'],
            'situs_resmi' => ['nullable', 'url:http,https', 'max:150'],
            'instagram' => ['nullable', 'url:http,https', 'max:200'],
            'facebook' => ['nullable', 'url:http,https', 'max:200'],
            'youtube' => ['nullable', 'url:http,https', 'max:200'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'whatsapp.regex' => 'Tulis nomor dengan awalan 62 tanpa spasi atau tanda plus, misalnya 6281234567890.',
        ];
    }
}
