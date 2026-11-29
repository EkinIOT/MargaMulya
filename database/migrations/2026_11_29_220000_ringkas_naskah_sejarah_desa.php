<?php

use App\Models\Pengaturan;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /** Naskah awal dari seeder versi sebelumnya. Hanya naskah ini yang diganti. */
    private const LAMA = "Desa Marga Mulya di Kecamatan Mauk, Kabupaten Tangerang, terbentuk pada 28 September 1983 melalui pemekaran dari Desa Ketapang. Tanggal itu kini diperingati warga sebagai hari ulang tahun desa. Pada 2025 desa merayakan HUT ke-42.\n\nNama Marga Mulya dipilih melalui musyawarah. Marga berarti kelompok atau keturunan, sedangkan Mulya berarti baik. Nama ini mengandung harapan agar masyarakatnya hidup rukun dan sejahtera.\n\nRingkasan ini disusun dari pemberitaan publik dan belum menjadi naskah resmi. Pemerintah Desa dapat menggantinya dengan naskah sendiri lewat CMS.";

    private const BARU = "Desa Marga Mulya terbentuk pada 28 September 1983 sebagai pemekaran dari Desa Ketapang, Kecamatan Mauk. Tanggal itu diperingati setiap tahun sebagai hari jadi desa. Pada HUT ke-43 tahun 2026, desa juga menghidupkan kembali tradisi sedekah Ruwat Bumi.\n\nNama Marga Mulya dipilih lewat musyawarah warga. Marga berarti kelompok atau keturunan, mulya berarti baik, dengan harapan desa menjadi tempat yang baik untuk ditinggali.";

    /**
     * Ringkas naskah sejarah bawaan. Naskah yang sudah diubah admin lewat CMS tidak disentuh.
     */
    public function up(): void
    {
        if (Schema::hasTable('pengaturan') && Pengaturan::ambil('sejarah_naskah') === self::LAMA) {
            Pengaturan::simpan('sejarah_naskah', self::BARU);
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('pengaturan') && Pengaturan::ambil('sejarah_naskah') === self::BARU) {
            Pengaturan::simpan('sejarah_naskah', self::LAMA);
        }
    }
};
