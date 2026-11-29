<?php

namespace App\Services\Pesisir;

use Illuminate\Http\Client\Pool;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Pengambilan data luar secara paralel (Http::pool) dengan cache.
 * Setiap permintaan yang gagal menghasilkan null; penganalisis yang memutuskan dampaknya.
 * Di Vercel CACHE_STORE=array (tidak bertahan antar-permintaan), jadi paralel adalah kunci kecepatan.
 */
class SumberData
{
    /**
     * @param  array<string, array{url: string, query?: array<string, mixed>, menit?: int}>  $permintaan
     * @return array<string, array<mixed>|null>
     */
    public function ambil(array $permintaan): array
    {
        $hasil = [];
        $perlu = [];

        foreach ($permintaan as $nama => $p) {
            $kunci = $this->kunciCache($p);
            $simpan = $this->bacaCache($kunci);

            if (is_array($simpan)) {
                $hasil[$nama] = $simpan;
            } else {
                $perlu[$nama] = $p + ['kunci' => $kunci];
            }
        }

        if ($perlu === []) {
            return $hasil;
        }

        $timeout = (float) config('pesisir.sumber.timeout_detik', 8);
        $agen = (string) config('pesisir.sumber.user_agent');

        try {
            $respons = Http::pool(function (Pool $pool) use ($perlu, $timeout, $agen) {
                foreach ($perlu as $nama => $p) {
                    $pool->as($nama)->timeout($timeout)->connectTimeout(min(4, $timeout))
                        ->withHeaders(['User-Agent' => $agen, 'Accept' => 'application/json'])
                        ->get($p['url'], $p['query'] ?? []);
                }
            });
        } catch (Throwable $e) {
            Log::warning('Pesisir: pool gagal', ['pesan' => $e->getMessage()]);
            $respons = [];
        }

        foreach ($perlu as $nama => $p) {
            $r = $respons[$nama] ?? null;
            $json = null;

            if ($r instanceof Response && $r->successful()) {
                $json = $r->json();
                $json = is_array($json) ? $json : null;

                // Open-Meteo membalas {"error": true, "reason": ...} untuk parameter yang salah.
                if (is_array($json) && ($json['error'] ?? false) === true) {
                    Log::warning('Pesisir: Open-Meteo menolak', ['sumber' => $nama, 'alasan' => $json['reason'] ?? null]);
                    $json = null;
                }
            } elseif ($r !== null) {
                Log::info('Pesisir: sumber gagal', ['sumber' => $nama, 'status' => $r instanceof Response ? $r->status() : get_class($r)]);
            }

            if ($json !== null) {
                $this->tulisCache($p['kunci'], $json, $p['menit'] ?? (int) config('pesisir.sumber.cache_menit', 15));
            }

            $hasil[$nama] = $json;
        }

        return $hasil;
    }

    /** Cache yang bermasalah (mis. basis data cache belum siap) hanya berarti tanpa cache, bukan kegagalan. */
    private function bacaCache(string $kunci): mixed
    {
        try {
            return Cache::get($kunci);
        } catch (Throwable $e) {
            Log::warning('Pesisir: cache tidak terbaca', ['pesan' => $e->getMessage()]);

            return null;
        }
    }

    /** @param  array<mixed>  $json */
    private function tulisCache(string $kunci, array $json, int $menit): void
    {
        try {
            Cache::put($kunci, $json, now()->addMinutes($menit));
        } catch (Throwable $e) {
            Log::warning('Pesisir: cache tidak tersimpan', ['pesan' => $e->getMessage()]);
        }
    }

    /** @param  array<string, mixed>  $p */
    private function kunciCache(array $p): string
    {
        return 'pesisir:'.sha1($p['url'].'?'.http_build_query($p['query'] ?? []));
    }
}
