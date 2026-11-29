<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\DataKelompokRequest;
use App\Models\DataBaris;
use App\Models\DataKelompok;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DataDesaController extends Controller
{
    public function index(): Response
    {
        $daftar = DataKelompok::query()
            ->withCount('baris')
            ->orderBy('urutan')
            ->orderBy('id')
            ->get()
            ->map(fn (DataKelompok $k) => [
                'id' => $k->id,
                'kategori' => $k->kategori,
                'judul' => $k->judul,
                'jumlahBaris' => $k->baris_count,
                'diterbitkan' => $k->diterbitkan,
                'dataContoh' => $k->data_contoh,
            ]);

        return Inertia::render('admin/data-desa/index', ['daftar' => $daftar]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/data-desa/form', [
            'kelompok' => null,
            'kategoriUsul' => $this->kategoriUsul(),
        ]);
    }

    public function store(DataKelompokRequest $request): RedirectResponse
    {
        DB::transaction(function () use ($request) {
            $kelompok = DataKelompok::create($this->atribut($request));
            $this->simpanBaris($kelompok, (array) $request->input('baris', []));
        });

        return to_route('admin.data-desa.index')->with('pesan', 'Data disimpan.');
    }

    public function edit(DataKelompok $data_desa): Response
    {
        $data_desa->load('baris');

        return Inertia::render('admin/data-desa/form', [
            'kelompok' => [
                'id' => $data_desa->id,
                'kategori' => $data_desa->kategori,
                'judul' => $data_desa->judul,
                'satuan' => $data_desa->satuan,
                'urutan' => $data_desa->urutan,
                'diterbitkan' => $data_desa->diterbitkan,
                'data_contoh' => $data_desa->data_contoh,
                'baris' => $data_desa->baris->map(fn (DataBaris $b) => [
                    'label' => $b->label,
                    'nilai' => (string) $b->angka(),
                ])->all(),
            ],
            'kategoriUsul' => $this->kategoriUsul(),
        ]);
    }

    public function update(DataKelompokRequest $request, DataKelompok $data_desa): RedirectResponse
    {
        DB::transaction(function () use ($request, $data_desa) {
            $data_desa->update($this->atribut($request));
            $this->simpanBaris($data_desa, (array) $request->input('baris', []));
        });

        return to_route('admin.data-desa.index')->with('pesan', 'Perubahan disimpan.');
    }

    public function destroy(DataKelompok $data_desa): RedirectResponse
    {
        $data_desa->delete();

        return to_route('admin.data-desa.index')->with('pesan', 'Data dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function atribut(DataKelompokRequest $request): array
    {
        $data = $request->safe()->except('baris');
        $data['urutan'] = (int) ($data['urutan'] ?? 0);
        // Nama kategori tanpa awalan huruf ("A. ", "B. ", dst.), supaya tombol di halaman publik bersih.
        $data['kategori'] = trim((string) preg_replace('/^[A-Za-z]\.\s+/', '', (string) $data['kategori']));

        return $data;
    }

    /**
     * Ganti seluruh baris kelompok dengan yang dikirim formulir.
     *
     * @param  array<int, array<string, mixed>>  $baris
     */
    private function simpanBaris(DataKelompok $kelompok, array $baris): void
    {
        $kelompok->baris()->delete();

        foreach (array_values($baris) as $urutan => $b) {
            $kelompok->baris()->create([
                'label' => trim((string) $b['label']),
                'nilai' => $b['nilai'],
                'urutan' => $urutan,
            ]);
        }
    }

    /**
     * Kategori yang sudah dipakai ditambah usulan awal, tanpa duplikat.
     *
     * @return array<int, string>
     */
    private function kategoriUsul(): array
    {
        return collect(DataKelompok::KATEGORI_USUL)
            ->merge(DataKelompok::query()->distinct()->pluck('kategori'))
            ->unique()
            ->values()
            ->all();
    }
}
