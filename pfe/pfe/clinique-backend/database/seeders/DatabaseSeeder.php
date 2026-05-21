<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@clinique.test'],
            [
                'name' => 'Administrateur',
                'password' => 'password',
                'role' => 'admin',
            ]
        );

        User::query()->updateOrCreate(
            ['email' => 'secretaire@clinique.test'],
            [
                'name' => 'Secrétaire',
                'password' => 'password',
                'role' => 'secretaire',
            ]
        );

        User::query()->updateOrCreate(
            ['email' => 'medecin@clinique.test'],
            [
                'name' => 'Dr. Karim Tazi',
                'password' => 'password',
                'role' => 'medecin',
            ]
        );

        $this->call(CliniqueSeeder::class);
    }
}
