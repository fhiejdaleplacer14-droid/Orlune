<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Creates the first administrator from ADMIN_EMAIL / ADMIN_PASSWORD.
 * Locally, missing values fall back to admin@orlune.test with a random password that is printed once.
 * Credentials are never hardcoded.
 */
class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('ADMIN_EMAIL');
        $password = env('ADMIN_PASSWORD');

        if (! $email || ! $password) {
            if (app()->environment('production')) {
                $this->command?->warn('ADMIN_EMAIL / ADMIN_PASSWORD not set: no admin created.');

                return;
            }
            $email ??= 'admin@orlune.test';
            $password = Str::password(20);
            $this->command?->info("Local admin: {$email} / {$password}  (shown once; set ADMIN_PASSWORD to choose your own)");
        }

        if (User::where('email', $email)->exists()) {
            return;
        }

        $user = new User(['name' => 'ORLUNE Admin', 'email' => $email, 'password' => $password]);
        $user->role = UserRole::Admin;
        $user->email_verified_at = now();
        $user->save();
    }
}
