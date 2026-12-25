<?php

namespace Database\Factories;

use App\Models\Task;
use Illuminate\Database\Eloquent\Factories\Factory;
// add it for factory relationship
use App\Models\User;
/**
 * @extends Factory<Task>
 */
class TaskFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(), // create a new user for each task
            'title' => fake()->sentence(4),
            'description' => fake()->paragraph(),
            'status' => fake()->randomElement(['todo', 'progress', 'done']),
            'priority' => fake()->randomElement(['Low', 'Medium', 'High']),
            'due' => fake()->dateTimeBetween('-1 week', '+1 month')->format('Y-m-d'),
        ];
    }

    public function overdue(): static
    {
        return $this-> state(fn (array $attributes) => [
            'status' => 'todo',
            'due' => fake()->dateTimeBetween('-1 month', '-1 day')->format('Y-m-d'),
        ]);
    }
}
