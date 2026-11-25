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
        Schema::create('aspirasi', function (Blueprint $table) {
            $table->id();
            $table->string('nama', 100)->nullable();
            $table->string('kontak', 100)->nullable();
            $table->string('kategori', 40);
            $table->text('pesan');
            // baru, ditinjau, selesai. Admin mengubah status lewat CMS.
            $table->string('status', 20)->default('baru')->index();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('aspirasi');
    }
};
