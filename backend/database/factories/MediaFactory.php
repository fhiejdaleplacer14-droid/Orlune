<?php

namespace Database\Factories;

use App\Models\Media;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<Media> */
class MediaFactory extends Factory
{
    public function definition(): array
    {
        // Cloudinary's public "demo" cloud: real, harmless images for development.
        return [
            'cloudinary_public_id' => 'orlune/dev/'.Str::uuid(),
            'secure_url' => 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
            'format' => 'jpg',
            'width' => 1200,
            'height' => 1500,
            'bytes' => fake()->numberBetween(80_000, 400_000),
            'alt_text' => fake()->sentence(4),
        ];
    }
}
