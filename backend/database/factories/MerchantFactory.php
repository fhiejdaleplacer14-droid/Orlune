<?php

namespace Database\Factories;

use App\Enums\ActiveStatus;
use App\Models\Merchant;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<Merchant> */
class MerchantFactory extends Factory
{
    public function definition(): array
    {
        $name = fake()->unique()->company();

        return [
            'name' => $name,
            'slug' => Str::slug($name),
            'website_url' => 'https://www.'.Str::slug($name).'.example',
            'status' => ActiveStatus::Active,
        ];
    }
}
