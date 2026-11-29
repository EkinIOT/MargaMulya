<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\ApbdesRequest;
use App\Models\Pengaturan;
use App\Support\Apbdes;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ApbdesController extends Controller
{
    public function edit(): Response
    {
        $data = Apbdes::data();

        return Inertia::render('admin/apbdes', [
            'apbdes' => [
                'tahun' => (string) $data['tahun'],
                'per' => (string) $data['per'],
                'contoh' => (bool) $data['contoh'],
                'kelompok' => collect(Apbdes::KELOMPOK)->map(fn (array $k, string $id) => [
                    'id' => $id,
                    'judul' => $k['title'],
                    'keterangan' => $k['description'],
                    'baris' => collect($data[$id])->map(fn (array $b) => [
                        'label' => (string) $b['label'],
                        'anggaran' => (string) (int) $b['anggaran'],
                        'realisasi' => (string) (int) $b['realisasi'],
                        'jenis' => (string) ($b['jenis'] ?? 'penerimaan'),
                    ])->values()->all(),
                ])->values()->all(),
            ],
        ]);
    }

    public function update(ApbdesRequest $request): RedirectResponse
    {
        $data = $request->validated();

        $simpan = [
            'tahun' => (int) $data['tahun'],
            'per' => trim($data['per']),
            'contoh' => (bool) $data['contoh'],
        ];

        foreach (array_keys(Apbdes::KELOMPOK) as $id) {
            $simpan[$id] = collect($data[$id])->map(function (array $b) use ($id) {
                $baris = [
                    'label' => trim($b['label']),
                    'anggaran' => (int) round((float) $b['anggaran']),
                    'realisasi' => (int) round((float) $b['realisasi']),
                ];

                if ($id === 'pembiayaan') {
                    $baris['jenis'] = $b['jenis'];
                }

                return $baris;
            })->values()->all();
        }

        Pengaturan::simpan(Apbdes::KUNCI, $simpan);

        return back()->with('pesan', 'APBDes disimpan. Halaman Transparansi sudah memakai angka ini.');
    }
}
