<?php

namespace App\Http\Controllers\Pesisir;

use App\Http\Controllers\Controller;
use App\Services\Pesisir\LayananPesisir;
use DateTimeImmutable;
use DateTimeZone;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * API publik fitur pesisir (JSON). Dipakai halaman desa dan aplikasi lain.
 */
class PesisirController extends Controller
{
    public function __construct(private readonly LayananPesisir $layanan) {}

    /** GET /pesisir/rob — status banjir rob 7 hari ke depan. */
    public function rob(): JsonResponse
    {
        return response()->json($this->layanan->rob())
            ->header('Cache-Control', 'public, max-age=600');
    }

    /** GET /pesisir/zona-rob — status rob per zona (Aman, Hati-hati, Bahaya) pada tiap puncak pasang. */
    public function zonaRob(): JsonResponse
    {
        return response()->json($this->layanan->zonaRob())
            ->header('Cache-Control', 'public, max-age=600');
    }

    /** GET /pesisir/rob/prospek — prospek pasang tinggi 30 hari (perencanaan, bukan peringatan). */
    public function prospekRob(): JsonResponse
    {
        return response()->json($this->layanan->prospekRob())
            ->header('Cache-Control', 'public, max-age=3600');
    }

    /** GET /pesisir/melaut — penilaian layak melaut untuk satu rencana. */
    public function melaut(Request $request): JsonResponse
    {
        $data = $request->validate([
            'berangkat' => ['nullable', 'date'],
            'durasi' => ['nullable', 'integer', 'min:1', 'max:48'],
            'perahu' => ['nullable', Rule::in(array_keys(config('pesisir.melaut.perahu')))],
            'panjang' => ['nullable', 'numeric', 'min:3', 'max:40'],
            'zona' => ['nullable', Rule::in(array_keys(config('pesisir.melaut.zona')))],
        ]);

        $mulai = null;

        if (! empty($data['berangkat'])) {
            $mulai = (new DateTimeImmutable($data['berangkat'], new DateTimeZone(config('pesisir.zona_waktu'))))->getTimestamp();

            if ($mulai < now()->getTimestamp() - 3 * 3600 || $mulai > now()->getTimestamp() + 6 * 86400) {
                return response()->json(['message' => 'Waktu berangkat harus antara 3 jam lalu dan 6 hari ke depan.'], 422);
            }
        }

        return response()->json($this->layanan->melaut([
            'mulai' => $mulai,
            'durasi_jam' => $data['durasi'] ?? null,
            'perahu' => $data['perahu'] ?? null,
            'panjang_m' => $data['panjang'] ?? null,
            'zona' => $data['zona'] ?? null,
        ]))->header('Cache-Control', 'public, max-age=300');
    }

    /** GET /pesisir/peta — kelayakan melaut semua daerah tangkap pada beberapa waktu berangkat (untuk peta). */
    public function peta(Request $request): JsonResponse
    {
        $data = $request->validate([
            'durasi' => ['nullable', 'integer', 'min:1', 'max:48'],
            'perahu' => ['nullable', Rule::in(array_keys(config('pesisir.melaut.perahu')))],
            'panjang' => ['nullable', 'numeric', 'min:3', 'max:40'],
        ]);

        return response()->json($this->layanan->peta([
            'durasi_jam' => $data['durasi'] ?? null,
            'perahu' => $data['perahu'] ?? null,
            'panjang_m' => $data['panjang'] ?? null,
        ]))->header('Cache-Control', 'public, max-age=300');
    }

    /** GET /pesisir/pilihan — daftar daerah tangkap dan jenis perahu untuk formulir. */
    public function pilihan(): JsonResponse
    {
        /** @var array<string, mixed> $k */
        $k = (array) config('pesisir.melaut');

        return response()->json([
            'zona' => collect((array) $k['zona'])->map(fn (array $z, string $kunci) => [
                'kunci' => $kunci, 'nama' => $z['nama'], 'lat' => $z['lat'], 'lon' => $z['lon'], 'durasi_bawaan_jam' => $z['durasi_jam'],
            ])->values(),
            'perahu' => collect((array) $k['perahu'])->map(fn (array $p, string $kunci) => [
                'kunci' => $kunci, 'nama' => $p['nama'], 'panjang_bawaan_m' => $p['panjang_m'],
                'batas_angin_kn' => $p['angin_bahaya_kn'], 'batas_gelombang_m' => $p['gelombang_bahaya_m'],
            ])->values(),
            'bawaan' => ['zona' => $k['zona_bawaan'], 'perahu' => $k['perahu_bawaan']],
        ]);
    }
}
