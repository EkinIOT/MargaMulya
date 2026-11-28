<?php

namespace Tests\Unit\Pesisir;

use App\Services\Pesisir\PemahamPesan;
use App\Services\Pesisir\PenyusunJawaban;
use App\Services\Pesisir\Waktu;
use PHPUnit\Framework\TestCase;
use Tests\Pesisir\Skenario as S;

class PemahamPesanTest extends TestCase
{
    private function pahami(string $teks): array
    {
        // Minggu 29 Nov 2026, 16.00 WIB.
        return PemahamPesan::pahami($teks, S::SEKARANG - 12 * 3600, S::config()['melaut']['zona']);
    }

    public function test_besok_subuh_perahu_gt_dan_pulau(): void
    {
        $p = $this->pahami('Besok subuh aman melaut ke Pulau Laki? perahu 3 GT');

        $this->assertSame('Senin 30 Nov, 04.00 WIB', Waktu::label($p['mulai']));
        $this->assertSame('perahu', $p['perahu']);
        $this->assertSame('pulau_laki', $p['zona']);
    }

    public function test_jam_dan_durasi_dibedakan(): void
    {
        $p = $this->pahami('jam 4 pagi berangkat selama 6 jam, kapal 7 gt');

        $this->assertSame(6, $p['durasi_jam']);
        $this->assertSame('kapal_kecil', $p['perahu']);
        $this->assertSame('04.00', Waktu::jam($p['mulai']));
    }

    public function test_topik(): void
    {
        $this->assertSame('rob', $this->pahami('ada rob ga 3 hari ini?')['topik']);
        $this->assertSame('gelombang', $this->pahami('ombaknya tinggi ga?')['topik']);
        $this->assertSame('lain', $this->pahami('harga cabai berapa')['topik']);
        $this->assertNotSame('rob', $this->pahami('rumah roboh kena angin')['topik']);
    }

    public function test_jawaban_ai_yang_mengubah_keputusan_ditolak(): void
    {
        $fakta = ['keputusan' => 'TIDAK LAYAK MELAUT', 'indikator' => [['pesan' => 'Angin 18 knot.']]];
        $templat = 'TIDAK LAYAK MELAUT. Angin 18 knot.';

        $this->assertTrue(PenyusunJawaban::jawabanAiAman('TIDAK LAYAK MELAUT, Pak. Angin 18 knot.', $fakta, $templat));
        $this->assertFalse(PenyusunJawaban::jawabanAiAman('Masih LAYAK MELAUT kok, angin 18 knot.', $fakta, $templat));
        $this->assertFalse(PenyusunJawaban::jawabanAiAman('TIDAK LAYAK MELAUT. Angin 25 knot.', $fakta, $templat));
    }

    public function test_jawaban_ai_layak_tidak_boleh_memuat_tidak_layak(): void
    {
        $fakta = ['keputusan' => 'LAYAK MELAUT'];

        $this->assertFalse(PenyusunJawaban::jawabanAiAman('Hari ini TIDAK LAYAK MELAUT.', $fakta, 'LAYAK MELAUT.'));
    }
}
