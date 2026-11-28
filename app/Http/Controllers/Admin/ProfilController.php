<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ProfilRequest;
use App\Models\Pengaturan;
use App\Support\KontenDesa;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ProfilController extends Controller
{
    public const TIMELINE = ['date', 'title', 'source'];

    /** Kolom keempat berisi id foto (tabel media), boleh kosong. */
    public const PERANGKAT = ['kelompok', 'jabatan', 'nama', 'foto'];

    public const JAM = ['day', 'time'];

    public function edit(): Response
    {
        return Inertia::render('admin/profil', [
            'profil' => [
                'sambutan_naskah' => Pengaturan::ambil('sambutan_naskah', ''),
                'sambutan_nama' => Pengaturan::ambil('sambutan_nama', ''),
                'sambutan_data_contoh' => (bool) Pengaturan::ambil('sambutan_data_contoh', true),
                'sambutan_media_id' => Pengaturan::ambil('sambutan_media_id'),
                'visi' => Pengaturan::ambil('visi', ''),
                'visi_data_contoh' => (bool) Pengaturan::ambil('visi_data_contoh', true),
                'misi' => implode("\n", Pengaturan::ambil('misi', [])),
                'sejarah_naskah' => Pengaturan::ambil('sejarah_naskah', ''),
                'sejarah_timeline' => KontenDesa::daftarKeBaris(Pengaturan::ambil('sejarah_timeline', []), self::TIMELINE),
                'perangkat' => KontenDesa::daftarKeBaris(Pengaturan::ambil('perangkat', []), self::PERANGKAT),
                'jam_pelayanan' => KontenDesa::daftarKeBaris(Pengaturan::ambil('jam_pelayanan', []), self::JAM),
            ],
        ]);
    }

    public function update(ProfilRequest $request): RedirectResponse
    {
        $data = $request->validated();

        Pengaturan::simpan('sambutan_naskah', filled($data['sambutan_naskah'] ?? null) ? trim($data['sambutan_naskah']) : null);
        Pengaturan::simpan('sambutan_nama', filled($data['sambutan_nama'] ?? null) ? trim($data['sambutan_nama']) : null);
        Pengaturan::simpan('sambutan_data_contoh', (bool) ($data['sambutan_data_contoh'] ?? false));
        Pengaturan::simpan('sambutan_media_id', filled($data['sambutan_media_id'] ?? null) ? (int) $data['sambutan_media_id'] : null);
        Pengaturan::simpan('visi', trim($data['visi']));
        Pengaturan::simpan('visi_data_contoh', (bool) ($data['visi_data_contoh'] ?? false));
        Pengaturan::simpan('misi', array_column(KontenDesa::barisKeDaftar($data['misi'], ['misi']), 'misi'));
        Pengaturan::simpan('sejarah_naskah', filled($data['sejarah_naskah'] ?? null) ? trim($data['sejarah_naskah']) : null);
        Pengaturan::simpan('sejarah_timeline', KontenDesa::barisKeDaftar($data['sejarah_timeline'] ?? null, self::TIMELINE));
        Pengaturan::simpan('perangkat', KontenDesa::barisKeDaftar($data['perangkat'] ?? null, self::PERANGKAT));
        Pengaturan::simpan('jam_pelayanan', KontenDesa::barisKeDaftar($data['jam_pelayanan'] ?? null, self::JAM));

        return back()->with('pesan', 'Profil desa disimpan.');
    }
}
