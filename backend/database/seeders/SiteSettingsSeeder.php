<?php

namespace Database\Seeders;

use App\Models\SiteSetting;
use Illuminate\Database\Seeder;

/** Default settings. Existing values are never overwritten. */
class SiteSettingsSeeder extends Seeder
{
    public function run(): void
    {
        $defaults = [
            'site_name' => 'ORLUNE',
            'tagline' => 'Discover More. Choose Better.',
            'affiliate_disclosure' => 'ORLUNE may earn a commission when you buy through links on this site, at no extra cost to you.',
            'amazon_associates_disclosure' => 'As an Amazon Associate I earn from qualifying purchases.',
            'social_links' => (object) [],
            'default_seo' => ['title' => 'ORLUNE', 'description' => 'Discover More. Choose Better.'],
        ];

        foreach ($defaults as $key => $value) {
            SiteSetting::firstOrCreate(['key' => $key], ['value' => $value]);
        }
    }
}
