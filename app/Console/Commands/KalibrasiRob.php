<?php

namespace App\Console\Commands;

use App\Models\Pengaturan;
use App\Services\Pesisir\LayananPesisir;
use Illuminate\Console\Command;

class KalibrasiRob extends Command
{
    protected $signature = 'pesisir:kalibrasi-rob
        {kejadian* : Kejadian rob "YYYY-MM-DD HH:MM=genangan_m" (WIB), mis. "2026-11-20 07:00=0.2"}
        {--simpan : Simpan ambang yang disarankan ke pengaturan}';

    protected $description = 'Hitung ambang rob desa dari kejadian rob nyata (92 hari terakhir)';

    public function handle(LayananPesisir $layanan): int
    {
        $kejadian = [];

        foreach ($this->argument('kejadian') as $teks) {
            [$waktu, $genangan] = array_pad(explode('=', $teks, 2), 2, '0');
            $kejadian[] = ['waktu' => trim($waktu), 'genangan_m' => (float) $genangan];
        }

        $hasil = $layanan->kalibrasiRob($kejadian);

        foreach ($hasil['kejadian'] ?? [] as $k) {
            $this->line(sprintf('%s  muka air model %s m, genangan %s m -> ambang %s m',
                $k['waktu'], $k['muka_air_total_m'] ?? '-', $k['genangan_m'] ?? '-', $k['ambang_m'] ?? ($k['pesan'] ?? '-')));
        }

        if (! $hasil['berhasil']) {
            $this->error($hasil['pesan'] ?? 'Kalibrasi gagal.');

            return self::FAILURE;
        }

        $this->info("Ambang rob disarankan: {$hasil['ambang_disarankan_m']} m (datum MSL model Open-Meteo).");

        if ($this->option('simpan')) {
            Pengaturan::simpan('pesisir', array_merge((array) Pengaturan::ambil('pesisir', []), [
                'ambang_msl_m' => $hasil['ambang_disarankan_m'],
                'ambang_tanggal' => now()->toDateString(),
            ]));
            $this->info('Disimpan ke pengaturan.');
        }

        return self::SUCCESS;
    }
}
