<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Produk yang diajukan warga lewat halaman UMKM Desa. Masuk dalam keadaan tidak terbit
     * sampai admin meninjaunya.
     */
    public function up(): void
    {
        Schema::table('produk_umkm', function (Blueprint $table) {
            $table->boolean('diajukan_warga')->default(false)->after('data_contoh');
            $table->string('pengaju_nama', 100)->nullable()->after('diajukan_warga');
        });
    }

    public function down(): void
    {
        Schema::table('produk_umkm', function (Blueprint $table) {
            $table->dropColumn(['diajukan_warga', 'pengaju_nama']);
        });
    }
};
