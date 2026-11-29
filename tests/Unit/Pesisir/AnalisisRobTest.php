<?php

namespace Tests\Unit\Pesisir;

use App\Services\Pesisir\AnalisisRob;
use App\Services\Pesisir\DeretJam;
use App\Services\Pesisir\Level;
use PHPUnit\Framework\TestCase;
use Tests\Pesisir\Skenario as S;

class AnalisisRobTest extends TestCase
{
    private function nilai(array $data): array
    {
        $cfg = S::config();

        return AnalisisRob::jalankan($cfg['rob'] + ['zona_waktu' => 'Asia/Jakarta', 'arah_hadap_pantai' => 0], $data + [
            'laut' => S::mukaAir(), 'cuaca' => S::cuacaRob(), 'sungai' => null, 'pengamatan' => null,
            'peringatan_bmkg' => null, 'ambang_msl_m' => null, 'ambang_tanggal' => null, 'sekarang' => S::SEKARANG,
        ]);
    }

    private function perbani(): DeretJam
    {
        return S::mukaAir(fn (int $h) => $h >= 0 ? -0.15 : 0.0);
    }

    public function test_pasang_perbani_aman(): void
    {
        $r = $this->nilai(['laut' => $this->perbani()]);

        $this->assertSame(Level::AMAN, $r['status']);
        $this->assertSame('statistik', $r['mode']);
        $this->assertSame(93, $r['ambang']['hari_riwayat']);
    }

    public function test_peringatan_bmkg_minimal_waspada(): void
    {
        $r = $this->nilai(['laut' => $this->perbani(), 'peringatan_bmkg' => ['mulai' => S::SEKARANG - 3600, 'selesai' => S::SEKARANG + 4 * 86400, 'catatan' => null]]);

        $this->assertSame(Level::WASPADA, $r['status']);
    }

    public function test_ambang_terkalibrasi(): void
    {
        $puncak = S::mukaAir()->nilai(S::SEKARANG + S::jamPuncakTertinggi(S::mukaAir()) * 3600, 'sea_level_height_msl');

        $this->assertSame(Level::SIAGA, $this->nilai(['ambang_msl_m' => $puncak - 0.05])['status']);
        $this->assertSame(Level::AWAS, $this->nilai(['ambang_msl_m' => $puncak - 0.40])['status']);
        $this->assertSame('terkalibrasi', $this->nilai(['ambang_msl_m' => $puncak - 0.05])['mode']);
    }

    public function test_hujan_saat_pasang_tinggi_menaikkan_tingkat(): void
    {
        $jp = S::jamPuncakTertinggi(S::mukaAir());
        $tinggi = S::mukaAir(fn (int $h) => 0.25 * exp(-(($h - $jp) ** 2) / 18));
        $tanpa = $this->nilai(['laut' => $tinggi]);
        $dengan = $this->nilai(['laut' => $tinggi, 'cuaca' => S::cuacaRob(fn ($h) => abs($h - $jp) <= 3 ? 5.0 : 0.0)]);

        $this->assertSame(Level::SIAGA, $tanpa['status']);
        $this->assertSame(Level::AWAS, $dengan['status']);
    }

    public function test_harmonik_memisahkan_pasang_astronomis(): void
    {
        $jp = S::jamPuncakTertinggi(S::mukaAir());
        $r = $this->nilai(['laut' => S::mukaAir(fn (int $h) => 0.25 * exp(-(($h - $jp) ** 2) / 18))]);
        $puncak = array_values(array_filter($r['puncak'], fn ($p) => $p['unix'] === S::SEKARANG + $jp * 3600))[0];

        // Data uji dibangun dari konstituen K1 0,30 m dan O1 0,20 m: harmonik harus menemukannya kembali.
        $this->assertEqualsWithDelta(0.30, $r['harmonik']['konstituen']['K1']['amplitudo_m'], 0.01);
        $this->assertEqualsWithDelta(0.20, $r['harmonik']['konstituen']['O1']['amplitudo_m'], 0.01);
        $this->assertSame('harian tunggal (diurnal)', $r['harmonik']['tipe']);
        // Anomali 25 cm terbaca sebagai bagian non-pasang.
        $this->assertEqualsWithDelta(0.25, $puncak['komponen']['non_pasang_m'], 0.02);
    }

    public function test_prospek_30_hari(): void
    {
        $cfg = S::config();
        $p = AnalisisRob::prospek($cfg['rob'] + ['zona_waktu' => 'Asia/Jakarta'], ['laut' => S::mukaAir(), 'sekarang' => S::SEKARANG]);

        $this->assertTrue($p['tersedia']);
        $this->assertCount(30, $p['hari']);
        $this->assertEqualsWithDelta(0.0, $p['anomali_muka_laut_m'], 0.01);
    }

    public function test_tanpa_data_tidak_pernah_aman(): void
    {
        $r = $this->nilai(['laut' => null]);

        $this->assertSame(Level::TIDAK_DIKETAHUI, $r['status']);
        $this->assertCount(7, $r['perkiraan_astronomis']);
    }

    public function test_koreksi_tide_gauge_menghapus_beda_datum(): void
    {
        $laut = S::mukaAir();
        $jam = range(S::SEKARANG - 72 * 3600, S::SEKARANG, 3600);
        // Stasiun berdatum +1,5 m dari model, dan 3 jam terakhir air 20 cm lebih tinggi dari model.
        $obs = DeretJam::dariBaris(array_combine($jam, array_map(fn ($ts) => [
            'muka_air' => 1.5 + $laut->nilai($ts, 'sea_level_height_msl') + ($ts >= S::SEKARANG - 3 * 3600 ? 0.2 : 0.0),
        ], $jam)));

        $this->assertEqualsWithDelta(0.19, AnalisisRob::koreksiPengamatan($laut, $obs, S::SEKARANG), 0.02);
    }
}
