<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Foto galeri bisa berupa unggahan admin (media_id) atau foto bawaan situs (gambar).
     */
    public function up(): void
    {
        Schema::table('galeri', function (Blueprint $table) {
            $table->unsignedBigInteger('media_id')->nullable()->after('id');
            $table->string('gambar', 40)->nullable()->change();
        });
    }

    public function down(): void
    {
        Schema::table('galeri', function (Blueprint $table) {
            $table->dropColumn('media_id');
        });
    }
};
