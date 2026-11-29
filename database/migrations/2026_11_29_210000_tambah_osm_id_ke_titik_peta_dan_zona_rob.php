<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Penanda asal data OpenStreetMap (mis. "node/123"), supaya `php artisan peta:impor-osm`
     * bisa dijalankan ulang tanpa membuat titik atau zona ganda.
     */
    public function up(): void
    {
        Schema::table('titik_peta', function (Blueprint $table) {
            $table->string('osm_id', 40)->nullable()->unique()->after('id');
        });

        Schema::table('zona_rob', function (Blueprint $table) {
            $table->string('osm_id', 40)->nullable()->unique()->after('id');
        });
    }

    public function down(): void
    {
        Schema::table('zona_rob', function (Blueprint $table) {
            $table->dropUnique(['osm_id']);
            $table->dropColumn('osm_id');
        });

        Schema::table('titik_peta', function (Blueprint $table) {
            $table->dropUnique(['osm_id']);
            $table->dropColumn('osm_id');
        });
    }
};
