<?php

namespace App\Http\Middleware;

use App\Models\Pengumuman;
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
            'pengumuman' => fn () => $request->is('admin*', 'settings*')
                ? []
                : Pengumuman::tampil()
                    ->latest('tanggal')
                    ->latest('id')
                    ->limit(20)
                    ->get()
                    ->map->toPublik()
                    ->all(),
            // Pesan singkat setelah admin menyimpan atau menghapus sesuatu.
            'pesan' => fn () => $request->session()->get('pesan'),
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
        ];
    }
}
