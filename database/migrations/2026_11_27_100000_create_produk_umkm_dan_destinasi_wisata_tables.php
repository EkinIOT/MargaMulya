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
        // Etalase UMKM: produk warga yang dipesan lewat WhatsApp. Tanpa keranjang atau pembayaran.
        Schema::create('produk_umkm', function (Blueprint $table) {
            $table->id();
            $table->string('nama', 120);
            $table->string('kategori', 40);
            // Nama usaha atau pembuat. Kosong bila belum diketahui.
            $table->string('usaha', 120)->nullable();
            $table->unsignedInteger('harga')->nullable();
            $table->string('satuan_harga', 30)->nullable();
            $table->text('deskripsi');
            // Foto: unggahan admin (media) atau kunci gambar bawaan di homepage.ts.
            $table->unsignedBigInteger('media_id')->nullable();
            $table->string('gambar', 40)->nullable();
            // Format internasional tanpa plus, misalnya 628xxxxxxxxxx.
            $table->string('whatsapp', 20)->nullable();
            $table->boolean('unggulan')->default(false);
            $table->unsignedInteger('urutan')->default(0);
            $table->boolean('diterbitkan')->default(true);
            $table->boolean('data_contoh')->default(false);
            $table->timestamps();

            $table->index(['diterbitkan', 'urutan']);
        });

        // Destinasi wisata desa. Koordinat boleh kosong: destinasi tanpa titik tetap tampil di daftar.
        Schema::create('destinasi_wisata', function (Blueprint $table) {
            $table->id();
            $table->string('nama', 120);
            $table->string('kategori', 40);
            $table->string('ringkasan', 200);
            $table->text('deskripsi');
            $table->unsignedBigInteger('media_id')->nullable();
            $table->string('gambar', 40)->nullable();
            $table->string('alamat', 200)->nullable();
            $table->decimal('lintang', 10, 7)->nullable();
            $table->decimal('bujur', 10, 7)->nullable();
            // Tautan Google Maps buatan admin, dipakai bila koordinat belum ada.
            $table->string('tautan_peta', 300)->nullable();
            $table->string('jam_buka', 120)->nullable();
            $table->string('tiket', 120)->nullable();
            // Satu butir per baris.
            $table->text('fasilitas')->nullable();
            $table->text('aktivitas')->nullable();
            $table->text('petunjuk_arah')->nullable();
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
        Schema::dropIfExists('destinasi_wisata');
        Schema::dropIfExists('produk_umkm');
    }
};
