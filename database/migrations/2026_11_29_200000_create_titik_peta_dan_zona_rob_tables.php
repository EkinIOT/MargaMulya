<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Titik di Peta Desa (UMKM, fasilitas umum, ATM, titik evakuasi, dan seterusnya).
        // Destinasi wisata tidak disimpan di sini: petanya membaca tabel destinasi_wisata.
        Schema::create('titik_peta', function (Blueprint $table) {
            $table->id();
            $table->string('nama', 120);
            $table->string('kategori', 30);
            $table->string('keterangan', 300)->nullable();
            $table->string('alamat', 200)->nullable();
            $table->decimal('lintang', 10, 7);
            $table->decimal('bujur', 10, 7);
            $table->string('jam', 120)->nullable();
            $table->unsignedInteger('urutan')->default(0);
            $table->boolean('diterbitkan')->default(true);
            $table->boolean('data_contoh')->default(false);
            $table->timestamps();

            $table->index(['diterbitkan', 'kategori', 'urutan']);
        });

        // Zona rawan rob. Warna zona di peta dihitung dari ambang genangan zona dan prakiraan
        // muka air. Zona tanpa ambang tampil abu-abu "Belum dinilai", tidak pernah "Aman".
        Schema::create('zona_rob', function (Blueprint $table) {
            $table->id();
            $table->string('nama', 120);
            $table->string('keterangan', 300)->nullable();
            // Daftar titik batas zona: [[lintang, bujur], ...], minimal 3 titik.
            $table->json('poligon');
            // Muka air total (meter, datum model Open-Meteo) saat zona mulai tergenang.
            $table->decimal('ambang_msl_m', 6, 3)->nullable();
            // Dasar angka ambang: kejadian nyata, siapa yang mencatat, kapan.
            $table->string('dasar_ambang', 300)->nullable();
            $table->unsignedInteger('urutan')->default(0);
            $table->boolean('diterbitkan')->default(true);
            $table->boolean('data_contoh')->default(false);
            $table->timestamps();

            $table->index(['diterbitkan', 'urutan']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('zona_rob');
        Schema::dropIfExists('titik_peta');
    }
};
