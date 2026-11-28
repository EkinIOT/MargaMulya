<?php

namespace App\Http\Controllers\Publik;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Models\Pengaturan;
use Inertia\Inertia;
use Inertia\Response;

class ProfilDesaController extends Controller
{
    /**
     * Halaman Profil Desa. Sambutan, visi, misi, sejarah, dan perangkat desa dari CMS.
     */
    public function __invoke(): Response
    {
        $perangkat = collect((array) Pengaturan::ambil('perangkat', []))
            ->groupBy('kelompok')
            ->map(fn ($roles, $kelompok) => [
                'id' => (string) str($kelompok)->slug(),
                'title' => $kelompok,
                'roles' => $roles->map(fn (array $r) => [
                    'jabatan' => $r['jabatan'],
                    'nama' => $r['nama'] ?? null,
                    'foto' => filled($r['foto'] ?? null) ? Media::url((int) $r['foto']) : null,
                ])->values()->all(),
            ])
            ->values()
            ->all();

        return Inertia::render('desa/profil', [
            'profil' => [
                'sambutan' => [
                    'naskah' => Pengaturan::ambil('sambutan_naskah'),
                    'nama' => Pengaturan::ambil('sambutan_nama'),
                    'foto' => filled(Pengaturan::ambil('sambutan_media_id')) ? Media::url((int) Pengaturan::ambil('sambutan_media_id')) : null,
                    'dataContoh' => (bool) Pengaturan::ambil('sambutan_data_contoh', true),
                ],
                'visi' => Pengaturan::ambil('visi', ''),
                'visiDataContoh' => (bool) Pengaturan::ambil('visi_data_contoh', true),
                'misi' => Pengaturan::ambil('misi', []),
                'sejarahNaskah' => Pengaturan::ambil('sejarah_naskah'),
                'sejarahTimeline' => Pengaturan::ambil('sejarah_timeline', []),
                'perangkat' => $perangkat,
            ],
        ]);
    }
}
