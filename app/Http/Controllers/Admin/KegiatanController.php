<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\KegiatanRequest;
use App\Models\Kegiatan;
use App\Models\KegiatanFoto;
use App\Models\Media;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class KegiatanController extends Controller
{
    public function index(): Response
    {
        $daftar = Kegiatan::query()
            ->withCount('foto')
            ->orderByDesc('mulai')
            ->orderByDesc('id')
            ->get()
            ->map(fn (Kegiatan $k) => [
                'id' => $k->id,
                'judul' => $k->judul,
                'bidang' => $k->bidang,
                'anggaran' => $k->anggaran,
                'realisasi' => $k->realisasi,
                'status' => $k->status,
                'jumlahFoto' => $k->foto_count,
                'diterbitkan' => $k->diterbitkan,
                'dataContoh' => $k->data_contoh,
            ]);

        return Inertia::render('admin/kegiatan/index', ['daftar' => $daftar]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/kegiatan/form', [
            'kegiatan' => null,
            ...$this->pilihan(),
        ]);
    }

    public function store(KegiatanRequest $request): RedirectResponse
    {
        DB::transaction(function () use ($request) {
            $kegiatan = Kegiatan::create($request->safe()->except('foto'));
            $this->simpanFoto($kegiatan, (array) $request->input('foto', []));
        });

        return to_route('admin.kegiatan.index')->with('pesan', 'Kegiatan disimpan.');
    }

    public function edit(Kegiatan $kegiatan): Response
    {
        $kegiatan->load('foto');

        return Inertia::render('admin/kegiatan/form', [
            'kegiatan' => [
                'id' => $kegiatan->id,
                'judul' => $kegiatan->judul,
                'bidang' => $kegiatan->bidang,
                'lokasi' => $kegiatan->lokasi,
                'deskripsi' => $kegiatan->deskripsi,
                'sumber_dana' => $kegiatan->sumber_dana,
                'anggaran' => $kegiatan->anggaran,
                'realisasi' => $kegiatan->realisasi,
                'status' => $kegiatan->status,
                'mulai' => $kegiatan->mulai?->toDateString(),
                'selesai' => $kegiatan->selesai?->toDateString(),
                'diterbitkan' => $kegiatan->diterbitkan,
                'data_contoh' => $kegiatan->data_contoh,
                'foto' => $kegiatan->foto->map(fn (KegiatanFoto $f) => [
                    'media_id' => $f->media_id,
                    'gambar' => $f->gambar,
                    'tahap' => $f->tahap,
                    'keterangan' => $f->keterangan,
                    'tanggal' => $f->tanggal?->toDateString(),
                ])->all(),
            ],
            ...$this->pilihan(),
        ]);
    }

    public function update(KegiatanRequest $request, Kegiatan $kegiatan): RedirectResponse
    {
        DB::transaction(function () use ($request, $kegiatan) {
            $kegiatan->update($request->safe()->except('foto'));
            $this->simpanFoto($kegiatan, (array) $request->input('foto', []));
        });

        return to_route('admin.kegiatan.index')->with('pesan', 'Perubahan disimpan.');
    }

    public function destroy(Kegiatan $kegiatan): RedirectResponse
    {
        DB::transaction(function () use ($kegiatan) {
            $mediaId = $kegiatan->foto()->whereNotNull('media_id')->pluck('media_id');
            $kegiatan->delete();
            $this->hapusMediaYatim($mediaId->all());
        });

        return to_route('admin.kegiatan.index')->with('pesan', 'Kegiatan dihapus.');
    }

    /**
     * Ganti seluruh daftar foto kegiatan dengan yang dikirim formulir, lalu buang unggahan
     * yang tidak dipakai lagi.
     *
     * @param  array<int, array<string, mixed>>  $foto
     */
    private function simpanFoto(Kegiatan $kegiatan, array $foto): void
    {
        $lama = $kegiatan->foto()->whereNotNull('media_id')->pluck('media_id')->all();
        KegiatanFoto::where('kegiatan_id', $kegiatan->id)->delete();

        foreach (array_values($foto) as $urutan => $f) {
            $kegiatan->foto()->create([
                'tahap' => $f['tahap'],
                'media_id' => filled($f['media_id'] ?? null) ? (int) $f['media_id'] : null,
                'gambar' => filled($f['media_id'] ?? null) ? null : ($f['gambar'] ?? null),
                'keterangan' => filled($f['keterangan'] ?? null) ? trim($f['keterangan']) : null,
                'tanggal' => filled($f['tanggal'] ?? null) ? $f['tanggal'] : null,
                'urutan' => $urutan,
            ]);
        }

        $this->hapusMediaYatim($lama);
    }

    /**
     * Hapus unggahan yang tidak lagi dipakai foto kegiatan mana pun.
     *
     * @param  array<int, int>  $kandidat
     */
    private function hapusMediaYatim(array $kandidat): void
    {
        if ($kandidat === []) {
            return;
        }

        $dipakai = KegiatanFoto::whereIn('media_id', $kandidat)->pluck('media_id')->all();

        Media::whereIn('id', array_diff($kandidat, $dipakai))->delete();
    }

    /**
     * @return array<string, mixed>
     */
    private function pilihan(): array
    {
        return [
            'bidang' => Kegiatan::BIDANG,
            'status' => Kegiatan::STATUS,
            'tahap' => Kegiatan::TAHAP,
        ];
    }
}
