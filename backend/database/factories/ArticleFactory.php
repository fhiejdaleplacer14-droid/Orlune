<?php

namespace Database\Factories;

use App\Enums\ArticleStatus;
use App\Enums\ArticleType;
use App\Models\Article;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<Article> */
class ArticleFactory extends Factory
{
    public function definition(): array
    {
        $title = rtrim(fake()->unique()->sentence(6), '.');
        $paragraphs = collect(fake()->paragraphs(8))->map(fn ($p) => "<p>{$p}</p>")->implode("\n");

        return [
            'user_id' => User::factory(),
            'type' => fake()->randomElement(ArticleType::cases()),
            'title' => $title,
            'slug' => Str::slug($title),
            'excerpt' => fake()->sentence(20),
            'content' => "<h2>Overview</h2>\n{$paragraphs}",
            'status' => ArticleStatus::Draft,
            'published_at' => null,
        ];
    }

    public function published(): static
    {
        return $this->state(fn () => [
            'status' => ArticleStatus::Published,
            'published_at' => fake()->dateTimeBetween('-6 months', '-1 hour'),
        ]);
    }

    public function scheduled(?\DateTimeInterface $at = null): static
    {
        return $this->state(fn () => [
            'status' => ArticleStatus::Scheduled,
            'published_at' => $at ?? now()->addDays(3),
        ]);
    }

    public function archived(): static
    {
        return $this->state(fn () => ['status' => ArticleStatus::Archived, 'published_at' => now()->subMonth()]);
    }
}
