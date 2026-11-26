<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Agenda yang sudah lewat menjadi arsip kegiatan, dan kegiatan lingkungan
     * dapat ditandai sebagai Jejak Hijau lengkap dengan jumlah bibit.
     */
    public function up(): void
    {
        Schema::table('agenda', function (Blueprint $table) {
            $table->string('waktu', 60)->nullable()->change();
            $table->string('gambar', 40)->nullable()->after('kategori');
            $table->text('hasil')->nullable()->after('gambar');
            $table->string('sumber', 150)->nullable()->after('hasil');
            $table->boolean('jejak_hijau')->default(false)->after('sumber');
            $table->unsignedInteger('jumlah_bibit')->nullable()->after('jejak_hijau');
        });
    }

    public function down(): void
    {
        Schema::table('agenda', function (Blueprint $table) {
            $table->dropColumn(['gambar', 'hasil', 'sumber', 'jejak_hijau', 'jumlah_bibit']);
        });
    }
};
