<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Peta zona rawan rob tidak dipakai lagi (peta desa digabung ke peta wisata).
     */
    public function up(): void
    {
        Schema::dropIfExists('zona_rob');
    }

    public function down(): void
    {
        Schema::create('zona_rob', function (Blueprint $table) {
            $table->id();
            $table->string('osm_id', 40)->nullable()->unique();
            $table->string('nama', 120);
            $table->string('keterangan', 300)->nullable();
            $table->json('poligon');
            $table->decimal('ambang_msl_m', 6, 3)->nullable();
            $table->string('dasar_ambang', 300)->nullable();
            $table->unsignedInteger('urutan')->default(0);
            $table->boolean('diterbitkan')->default(true);
            $table->boolean('data_contoh')->default(false);
            $table->timestamps();
        });
    }
};
