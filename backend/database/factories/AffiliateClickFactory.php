<?php

namespace Database\Factories;

use App\Models\AffiliateClick;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<AffiliateClick> */
class AffiliateClickFactory extends Factory
{
    public function definition(): array
    {
        return [
            'clicked_at' => fake()->dateTimeBetween('-30 days'),
            'referrer_host' => fake()->randomElement(['pinterest.com', 'google.com', null]),
            'source' => fake()->randomElement(['pinterest', 'google', 'direct']),
            'anonymous_session_id' => fake()->uuid(),
        ];
    }
}
