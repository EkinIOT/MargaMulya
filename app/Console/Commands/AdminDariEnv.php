<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;

class AdminDariEnv extends Command
{
    protected $signature = 'admin:dari-env';

    protected $description = 'Buat admin pertama dari ADMIN_NAMA, ADMIN_EMAIL, dan ADMIN_PASSWORD';

    /**
     * Dipakai saat build di Vercel. Aman diulang: akun yang sudah ada hanya
     * dijadikan admin, kata sandinya tidak pernah diubah dari sini.
     */
    public function handle(): int
    {
        $email = config('admin.email');
        $kataSandi = config('admin.kata_sandi');

        if (! $email || ! $kataSandi) {
            $this->line('ADMIN_EMAIL atau ADMIN_PASSWORD belum diisi. Dilewati.');

            return self::SUCCESS;
        }

        $pengguna = User::where('email', $email)->first();

        if ($pengguna && ! $pengguna->is_active) {
            $this->warn("Akun {$email} sengaja dinonaktifkan dari Kelola admin. Dilewati.");

            return self::SUCCESS;
        }

        if ($pengguna) {
            $pengguna->forceFill(['is_admin' => true])->save();
            $this->info("Akun {$email} sudah ada dan dipastikan menjadi admin.");

            return self::SUCCESS;
        }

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
            'name' => (string) config('admin.nama'),
            'email' => $email,
            'password' => $kataSandi,
        ]);
        $admin->forceFill(['is_admin' => true, 'email_verified_at' => now()])->save();

        $this->info("Admin {$email} dibuat.");

        return self::SUCCESS;
    }
}
