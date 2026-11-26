<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Foto unggahan disimpan di basis data (base64) karena Vercel tidak menyimpan file.
        Schema::create('media', function (Blueprint $table) {
            $table->id();
            $table->string('nama', 150);
            $table->string('mime', 50);
            $table->unsignedInteger('ukuran');
            $table->longText('isi');
            $table->timestamps();
        });

        Schema::create('kegiatan', function (Blueprint $table) {
            $table->id();
            $table->string('judul', 150);
            $table->string('bidang', 100);
            $table->string('lokasi', 150)->nullable();
            $table->text('deskripsi')->nullable();
            $table->string('sumber_dana', 100)->nullable();
            $table->unsignedBigInteger('anggaran');
            $table->unsignedBigInteger('realisasi')->default(0);
            $table->string('status', 15)->default('direncanakan');
            $table->date('mulai')->nullable();
            $table->date('selesai')->nullable();
            $table->boolean('diterbitkan')->default(true);
            $table->boolean('data_contoh')->default(true);
            $table->timestamps();
        });

        Schema::create('kegiatan_foto', function (Blueprint $table) {
            $table->id();
            $table->foreignId('kegiatan_id')->constrained('kegiatan')->cascadeOnDelete();
            $table->string('tahap', 10);
            $table->foreignId('media_id')->nullable()->constrained('media')->nullOnDelete();
            $table->string('gambar', 40)->nullable();
            $table->string('keterangan', 150)->nullable();
            $table->date('tanggal')->nullable();
            $table->unsignedSmallInteger('urutan')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('kegiatan_foto');
        Schema::dropIfExists('kegiatan');
        Schema::dropIfExists('media');
    }
};
