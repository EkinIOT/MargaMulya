<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Satu kelompok data = satu grafik (misalnya "Penduduk menurut kelompok umur").
        Schema::create('data_kelompok', function (Blueprint $table) {
            $table->id();
            $table->string('kategori', 80);
            $table->string('judul', 150);
            $table->string('satuan', 30)->default('jiwa');
            $table->unsignedSmallInteger('urutan')->default(0);
            $table->boolean('diterbitkan')->default(true);
            $table->boolean('data_contoh')->default(true);
            $table->timestamps();
        });

        // Setiap baris adalah satu batang pada grafik.
        Schema::create('data_baris', function (Blueprint $table) {
            $table->id();
            $table->foreignId('kelompok_id')->constrained('data_kelompok')->cascadeOnDelete();
            $table->string('label', 80);
            $table->decimal('nilai', 14, 2);
            $table->unsignedSmallInteger('urutan')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('data_baris');
        Schema::dropIfExists('data_kelompok');
    }
};
