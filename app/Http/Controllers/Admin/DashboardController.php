<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Aspirasi;
use App\Models\Pengumuman;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        return Inertia::render('dashboard', [
            'ringkasan' => [
                'aspirasiBaru' => Aspirasi::where('status', 'baru')->count(),
                'aspirasiTotal' => Aspirasi::count(),
                'pengumumanTampil' => Pengumuman::tampil()->count(),
                'pengumumanPopup' => Pengumuman::tampil()->where('popup', true)->count(),
            ],
        ]);
    }
}
