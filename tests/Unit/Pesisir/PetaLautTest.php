<?php

namespace Tests\Unit\Pesisir;

use App\Services\Pesisir\Level;
use App\Services\Pesisir\PetaLaut;
use PHPUnit\Framework\TestCase;
use Tests\Pesisir\Skenario as S;

class PetaLautTest extends TestCase
{
    /** @return array<string, mixed> */
    private function peta(?callable $cuaca = null, ?int $durasi = 8, string $perahu = 'perahu', bool $tanpaLaut = false): array
    {
        $cfg = S::config();
        $k = $cfg['melaut'] + ['zona_waktu' => 'Asia/Jakarta'];
        $zona = [];
        $deret = [];

        foreach ($k['zona'] as $kunci => $z) {
            $zona[$kunci] = $z + ['kunci' => $kunci];
            $deret[$kunci] = [
                'cuaca' => S::cuaca($cuaca, 120), 'laut' => $tanpaLaut ? null : S::laut(null, 120),
                'laut_pesisir' => null, 'laut_model_lain' => null, 'ensembel' => [],
            ];
        }

        return PetaLaut::susun($k, $k['perahu'][$perahu] + ['kunci' => $perahu], $zona, $deret, [
            'bmkg_maritim' => null, 'gempa' => null, 'desa' => $cfg['desa'],
        ], S::SEKARANG, $durasi);
    }

    public function test_setiap_titik_punya_delapan_langkah_waktu(): void
    {
        $r = $this->peta();

        $this->assertSame(PetaLaut::LANGKAH_JAM, array_column($r['langkah'], 'jam'));
        $this->assertCount(count(S::config()['melaut']['zona']), $r['titik']);

        foreach ($r['titik'] as $t) {
            $this->assertCount(count(PetaLaut::LANGKAH_JAM), $t['langkah']);
        }
    }

    public function test_langkah_sekarang_sama_dengan_cek_layak_melaut(): void
    {
        $cfg = S::config();
        $k = $cfg['melaut'] + ['zona_waktu' => 'Asia/Jakarta'];
        $r = $this->peta(fn ($h, $v) => ['wind_speed_10m' => $h >= 5 ? 18.0 : 6.0] + $v);

        $langsung = \App\Services\Pesisir\AnalisisMelaut::jalankan($k, $k['perahu']['perahu'] + ['kunci' => 'perahu'], $k['zona']['pesisir'] + ['kunci' => 'pesisir'], [
            'cuaca' => S::cuaca(fn ($h, $v) => ['wind_speed_10m' => $h >= 5 ? 18.0 : 6.0] + $v, 120), 'laut' => S::laut(null, 120),
            'laut_pesisir' => null, 'laut_model_lain' => null, 'ensembel' => [], 'gempa' => null, 'bmkg_maritim' => null,
            'mulai' => \App\Services\Pesisir\Waktu::awalJam(S::SEKARANG + 1800), 'durasi_jam' => 6, 'sekarang' => S::SEKARANG, 'desa' => $cfg['desa'],
        ]);

        $pesisir = current(array_filter($r['titik'], fn ($t) => $t['kunci'] === 'pesisir'));
        $this->assertSame($langsung['keputusan'], $pesisir['langkah'][0]['keputusan']);
    }

    public function test_angin_kencang_nanti_mengubah_status_langkah_berikutnya(): void
    {
        // Angin 18 kn mulai 12 jam dari sekarang: berangkat sekarang (6 jam) masih layak, +12 jam tidak layak.
        $r = $this->peta(fn ($h, $v) => ['wind_speed_10m' => $h >= 12 ? 18.0 : 6.0] + $v, 6);
        $langkah = $r['titik'][0]['langkah'];
        $indeks = array_flip(PetaLaut::LANGKAH_JAM);

        $this->assertSame(Level::LAYAK, $langkah[$indeks[0]]['keputusan']);
        $this->assertSame(Level::TIDAK_LAYAK, $langkah[$indeks[12]]['keputusan']);
        $this->assertSame(Level::BAHAYA, $langkah[$indeks[12]]['kondisi']['status']);
        $this->assertSame('Kecepatan angin', $langkah[$indeks[12]]['faktor'][0]['nama']);
    }

    public function test_data_laut_hilang_tidak_pernah_layak(): void
    {
        $r = $this->peta(null, 8, 'perahu', true);

        foreach ($r['titik'] as $t) {
            foreach ($t['langkah'] as $l) {
                $this->assertNotSame(Level::LAYAK, $l['keputusan']);
                $this->assertNotSame([], $l['data_kurang']);
            }
        }
    }

    public function test_profil_perahu_mengubah_hasil_di_gelombang_yang_sama(): void
    {
        $cfg = S::config();
        $k = $cfg['melaut'] + ['zona_waktu' => 'Asia/Jakarta'];
        $zona = ['pesisir' => $k['zona']['pesisir'] + ['kunci' => 'pesisir']];
        $deret = ['pesisir' => [
            'cuaca' => S::cuaca(null, 120), 'laut' => S::laut(fn ($h, $v) => ['wave_height' => 1.1] + $v, 120),
            'laut_pesisir' => null, 'laut_model_lain' => null, 'ensembel' => [],
        ]];
        $hasil = fn (string $perahu) => PetaLaut::susun($k, $k['perahu'][$perahu] + ['kunci' => $perahu], $zona, $deret, [
            'bmkg_maritim' => null, 'gempa' => null, 'desa' => $cfg['desa'],
        ], S::SEKARANG, 8)['titik'][0]['langkah'][0]['keputusan'];

        // Ombak 1,1 m: di atas batas waspada perahu kecil (8 m), tetapi di bawah batas BMKG 1,25 m.
        $this->assertSame(Level::HATI_HATI, $hasil('perahu'));
    }

    public function test_sumber_dan_waktu_wib_tersedia(): void
    {
        $r = $this->peta();

        $this->assertSame('prakiraan_model', $r['jenis_data']);
        $this->assertStringEndsWith('WIB', $r['langkah'][0]['label']);
        $this->assertNotSame([], $r['sumber']);
    }
}
