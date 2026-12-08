<?php

namespace Database\Factories;

use App\Enums\PublishStatus;
use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<Product> */
class ProductFactory extends Factory
{
    public function definition(): array
    {
        $name = Str::title(fake()->unique()->words(3, true));

        return [
            'category_id' => Category::factory(),
            'brand_id' => Brand::factory(),
            'name' => $name,
            'slug' => Str::slug($name),
            'short_description' => fake()->sentence(14),
            'description' => fake()->paragraphs(3, true),
            'editorial_review' => fake()->paragraphs(2, true),
            'specifications' => [
                ['label' => 'Material', 'value' => fake()->randomElement(['Linen', 'Cotton', 'Merino wool', 'Leather', 'Recycled polyester'])],
                ['label' => 'Care', 'value' => fake()->randomElement(['Machine wash cold', 'Hand wash', 'Dry clean only', 'Wipe clean'])],
            ],
            'pros' => [fake()->sentence(5), fake()->sentence(6)],
            'cons' => [fake()->sentence(5)],
            'rating' => fake()->numberBetween(6, 10),
            'status' => PublishStatus::Draft,
            'published_at' => null,
        ];
    }

    public function published(): static
    {
        return $this->state(fn () => [
            'status' => PublishStatus::Published,
            'published_at' => fake()->dateTimeBetween('-6 months', '-1 hour'),
        ]);
    }

    public function archived(): static
    {
        return $this->state(fn () => ['status' => PublishStatus::Archived, 'published_at' => now()->subMonth()]);
    }

    /** Status published but publish date in the future: must not be visible yet. */
    public function publishedInFuture(): static
    {
        return $this->state(fn () => ['status' => PublishStatus::Published, 'published_at' => now()->addWeek()]);
    }
}
