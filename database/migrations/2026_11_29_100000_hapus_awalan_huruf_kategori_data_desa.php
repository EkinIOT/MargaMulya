<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Hapus awalan huruf ("A. ", "B. ", dst.) dari nama kategori data desa yang sudah tersimpan.
     */
    public function up(): void
    {
        DB::table('data_kelompok')->orderBy('id')->each(function ($k) {
            $baru = trim((string) preg_replace('/^[A-Za-z]\.\s+/', '', (string) $k->kategori));

            if ($baru !== '' && $baru !== $k->kategori) {
                DB::table('data_kelompok')->where('id', $k->id)->update(['kategori' => $baru]);
            }
        });
    }

    public function down(): void
    {
        // Awalan huruf tidak dikembalikan.
    }
};
