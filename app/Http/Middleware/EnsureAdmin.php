<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdmin
{
    /**
     * Hanya akun admin yang aktif boleh masuk ke CMS.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $pengguna = $request->user();

        abort_unless($pengguna?->is_admin, 403, 'Halaman ini hanya untuk admin desa.');
        abort_unless($pengguna->is_active, 403, 'Akun admin ini dinonaktifkan. Hubungi admin desa lain untuk mengaktifkannya lagi.');

        return $next($request);
    }
}
