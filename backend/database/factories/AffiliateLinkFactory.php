<?php

namespace Database\Factories;

use App\Enums\ActiveStatus;
use App\Models\AffiliateLink;
use App\Models\AffiliateProgram;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * Development/test links point at the reserved .example domain: never real affiliate URLs.
 *
 * @extends Factory<AffiliateLink>
 */
class AffiliateLinkFactory extends Factory
{
    public function definition(): array
    {
        return [
            'product_id' => Product::factory(),
            'affiliate_program_id' => AffiliateProgram::factory(),
            'destination_url' => 'https://shop.example/item/'.fake()->bothify('??####'),
            'tracking_label' => null,
            'is_primary' => false,
            'status' => ActiveStatus::Active,
        ];
    }

    public function primary(): static
    {
        return $this->state(fn () => ['is_primary' => true]);
    }

    public function inactive(): static
    {
        return $this->state(fn () => ['status' => ActiveStatus::Inactive]);
    }
}
