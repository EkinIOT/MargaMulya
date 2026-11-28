<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Pengaturan;
use App\Services\Pesisir\LayananPesisir;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Pengaturan fitur pesisir oleh admin desa: peringatan rob BMKG yang sedang berlaku,
 * ambang rob terkalibrasi, dan batas surut muara.
 */
class PesisirController extends Controller
{
    public function show(LayananPesisir $layanan): JsonResponse
    {
        return response()->json($layanan->pengaturan());
    }

    public function update(Request $request, LayananPesisir $layanan): JsonResponse
    {
        $data = $request->validate([
            'ambang_msl_m' => ['nullable', 'numeric', 'between:-3,5'],
            'ambang_tanggal' => ['nullable', 'date'],
            'batas_surut_muara_m' => ['nullable', 'numeric', 'between:-3,3'],
            'peringatan_bmkg' => ['nullable', 'array'],
            'peringatan_bmkg.mulai' => ['required_with:peringatan_bmkg', 'date'],
            'peringatan_bmkg.selesai' => ['required_with:peringatan_bmkg', 'date', 'after:peringatan_bmkg.mulai'],
            'peringatan_bmkg.catatan' => ['nullable', 'string', 'max:300'],
        ]);

        $lama = (array) Pengaturan::ambil('pesisir', []);
        $baru = array_merge($lama, $data);

        // Ambang baru tanpa tanggal: anggap dikalibrasi hari ini (untuk koreksi penurunan tanah).
        if (array_key_exists('ambang_msl_m', $data) && empty($data['ambang_tanggal'])) {
            $baru['ambang_tanggal'] = now()->toDateString();
        }

        Pengaturan::simpan('pesisir', $baru);

        return response()->json($layanan->pengaturan());
    }

    /** POST admin/pesisir/kalibrasi — ambang dari kejadian rob nyata; `simpan: true` untuk langsung memakai. */
    public function kalibrasi(Request $request, LayananPesisir $layanan): JsonResponse
    {
        $data = $request->validate([
            'kejadian' => ['required', 'array', 'min:1', 'max:20'],
            'kejadian.*.waktu' => ['required', 'date'],
            'kejadian.*.genangan_m' => ['required', 'numeric', 'between:0,2'],
            'simpan' => ['boolean'],
        ]);

        $hasil = $layanan->kalibrasiRob($data['kejadian']);

        if (($data['simpan'] ?? false) && $hasil['ambang_disarankan_m'] !== null) {
            Pengaturan::simpan('pesisir', array_merge((array) Pengaturan::ambil('pesisir', []), [
                'ambang_msl_m' => $hasil['ambang_disarankan_m'],
                'ambang_tanggal' => now()->toDateString(),
            ]));
            $hasil['disimpan'] = true;
        }

        return response()->json($hasil);
    }
}
