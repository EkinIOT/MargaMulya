<?php

namespace App\Http\Controllers\Pesisir;

use App\Http\Controllers\Controller;
use App\Services\Pesisir\LayananPesisir;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Chatbot nelayan "Tanya Laut". Keputusan layak/tidak layak dibuat aturan pasti;
 * AI (bila kunci Gemini diisi) hanya merapikan bahasa dan diperiksa ulang.
 */
class TanyaLautController extends Controller
{
    public function __invoke(Request $request, LayananPesisir $layanan): JsonResponse
    {
        $data = $request->validate([
            'pesan' => ['required', 'string', 'min:2', 'max:500'],
            'konteks' => ['nullable', 'array'],
            'konteks.perahu' => ['nullable', Rule::in(array_keys(config('pesisir.melaut.perahu')))],
            'konteks.panjang_m' => ['nullable', 'numeric', 'min:3', 'max:40'],
            'konteks.zona' => ['nullable', Rule::in(array_keys(config('pesisir.melaut.zona')))],
        ]);

        return response()->json($layanan->tanya($data['pesan'], $data['konteks'] ?? []));
    }
}
