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
        Schema::create('berita', function (Blueprint $table) {
            $table->id();
            $table->string('judul', 150);
            $table->string('slug', 170)->unique();
            $table->string('kategori', 40);
            $table->date('tanggal');
            $table->string('ringkasan', 300);
            // Paragraf dipisah baris kosong.
            $table->text('isi');
            $table->string('sumber', 150);
            // Kunci gambar di resources/js/data/homepage.ts (images).
            $table->string('gambar', 40);
            $table->boolean('diterbitkan')->default(true);
            $table->boolean('data_contoh')->default(false);
            $table->timestamps();

            $table->index(['diterbitkan', 'tanggal']);
        });

        Schema::create('agenda', function (Blueprint $table) {
            $table->id();
            $table->string('judul', 150);
            $table->date('tanggal');
            $table->string('waktu', 60);
            $table->string('tempat', 120);
            $table->string('kategori', 40);
            $table->boolean('diterbitkan')->default(true);
            $table->boolean('data_contoh')->default(false);
            $table->timestamps();

            $table->index(['diterbitkan', 'tanggal']);
        });

        Schema::create('galeri', function (Blueprint $table) {
            $table->id();
            $table->string('gambar', 40);
            $table->string('kategori', 40);
            $table->string('keterangan', 150);
            $table->unsignedInteger('urutan')->default(0);
            $table->boolean('diterbitkan')->default(true);
            $table->timestamps();

            $table->index(['diterbitkan', 'urutan']);
        });

        // Isi profil desa yang hanya satu per situs: visi, misi, sejarah, perangkat, jam pelayanan.
        Schema::create('pengaturan', function (Blueprint $table) {
            $table->string('kunci', 60)->primary();
            $table->json('nilai')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pengaturan');
        Schema::dropIfExists('galeri');
        Schema::dropIfExists('agenda');
        Schema::dropIfExists('berita');
    }
};
