<?php

namespace App\Http\Middleware;

use App\Models\Agenda;
use App\Models\Berita;
use App\Models\Pengaturan;
use App\Models\Pengumuman;
use App\Support\KontenDesa;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'auth' => [
                'user' => $request->user(),
            ],
            // Pengumuman yang sedang tampil untuk warga. Dipakai bar, daftar, dan pop-up.
            'pengumuman' => fn () => ! $this->untukPublik($request)
                ? []
                : Pengumuman::tampil()
                    ->latest('tanggal')
                    ->latest('id')
                    ->limit(20)
                    ->get()
                    ->map->toPublik()
                    ->all(),
            // Berita, agenda, dan jam pelayanan dari CMS. Kosong di halaman admin dan pengaturan.
            'berita' => fn () => $this->untukPublik($request)
                ? Berita::where('diterbitkan', true)->latest('tanggal')->latest('id')->limit(30)->get()->map->toPublik()->all()
                : [],
            'agenda' => fn () => $this->untukPublik($request)
                ? Agenda::where('diterbitkan', true)->whereDate('tanggal', '>=', today()->subDays(30))->orderBy('tanggal')->orderBy('id')->limit(50)->get()->map->toPublik()->all()
                : [],
            'jamPelayanan' => fn () => $this->untukPublik($request) ? Pengaturan::ambil('jam_pelayanan', []) : [],
            'kontak' => fn () => $this->untukPublik($request) ? KontenDesa::kontak() : null,
            // Pesan singkat setelah admin menyimpan atau menghapus sesuatu.
            'pesan' => fn () => $request->session()->get('pesan'),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }

    /**
     * Data konten hanya dimuat untuk halaman publik, bukan admin atau pengaturan akun.
     */
    private function untukPublik(Request $request): bool
    {
        return ! $request->is('admin', 'admin/*', 'settings', 'settings/*');
    }
}
