<?php

namespace Database\Seeders;
use App\Models\Task;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        // 10 normal users, each with 18 tasks
        User::factory(10)
            ->has(Task::factory()->count(18)) // create 5 tasks for each user
            ->has(Task::factory()->overdue()->count(2)) // create 2 overdue tasks for each user;
            ->create();
    }
}
