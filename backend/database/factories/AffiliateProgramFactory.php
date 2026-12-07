<?php

namespace Database\Factories;

use App\Enums\ActiveStatus;
use App\Models\AffiliateProgram;
use App\Models\Merchant;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<AffiliateProgram> */
class AffiliateProgramFactory extends Factory
{
    public function definition(): array
    {
        return [
            'merchant_id' => Merchant::factory(),
            'program_name' => fake()->company().' Partners',
            'region' => 'US',
            'tracking_configuration' => ['tag' => 'orlune-dev-20'],
            'disclosure_text' => 'ORLUNE may earn a commission from qualifying purchases.',
            'status' => ActiveStatus::Active,
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn () => ['status' => ActiveStatus::Inactive]);
    }
}
