<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;

class BuatAdmin extends Command
{
    protected $signature = 'admin:buat {nama : Nama admin} {email : Email untuk masuk}';

    protected $description = 'Buat akun admin CMS, atau jadikan akun yang sudah ada sebagai admin';

    /**
     * Pendaftaran publik dimatikan, jadi admin hanya dibuat lewat perintah ini.
     * Kata sandi diminta tersembunyi supaya tidak tersimpan di riwayat terminal.
     */
    public function handle(): int
    {
        $email = (string) $this->argument('email');
        $pengguna = User::where('email', $email)->first();

        if ($pengguna) {
            $pengguna->forceFill(['is_admin' => true])->save();
            $this->info("Akun {$email} sekarang admin.");

            return self::SUCCESS;
        }

        // Input tersembunyi. Bila terminal tidak mendukung (sebagian terminal Windows),
        // Symfony otomatis memakai input biasa, jadi perintah tetap bisa dipakai.
        $kataSandi = (string) $this->secret('Kata sandi (minimal 12 karakter, tidak tampil saat diketik)');

        $validator = Validator::make(
            ['email' => $email, 'password' => $kataSandi],
            ['email' => ['required', 'email'], 'password' => ['required', 'min:12']],
        );

        if ($validator->fails()) {
            foreach ($validator->errors()->all() as $pesan) {
                $this->error($pesan);
            }

            return self::FAILURE;
        }

        $admin = new User([
            'name' => (string) $this->argument('nama'),
            'email' => $email,
            'password' => $kataSandi,
        ]);
        $admin->forceFill(['is_admin' => true, 'email_verified_at' => now()])->save();

        $this->info("Admin {$email} dibuat.");

        return self::SUCCESS;
    }
}
