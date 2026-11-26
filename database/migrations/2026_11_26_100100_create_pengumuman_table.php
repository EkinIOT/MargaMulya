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
        Schema::create('pengumuman', function (Blueprint $table) {
            $table->id();
            $table->string('judul', 150);
            $table->text('isi');
            // Tanggal yang ditampilkan ke warga.
            $table->date('tanggal');
            // Disematkan di atas daftar dan memakai lencana Penting.
            $table->boolean('penting')->default(false);
            // Muncul sebagai pop-up sekali per kunjungan. Untuk keadaan darurat saja.
            $table->boolean('popup')->default(false);
            // Jendela tampil. Kosong berarti tanpa batas.
            $table->date('tampil_mulai')->nullable();
            $table->date('tampil_selesai')->nullable();
            // Draf tidak tampil di situs publik.
            $table->boolean('diterbitkan')->default(true);
            // Tanda "Data Contoh" sampai Pemerintah Desa mengisi data resmi.
            $table->boolean('data_contoh')->default(false);
            $table->timestamps();

            $table->index(['diterbitkan', 'tampil_mulai', 'tampil_selesai']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pengumuman');
    }
};
