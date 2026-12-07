<?php

namespace App\Http\Resources\Admin;

use App\Models\AffiliateProgram;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin AffiliateProgram */
class AffiliateProgramResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'merchant_id' => $this->merchant_id,
            'merchant' => $this->whenLoaded('merchant', fn () => ['id' => $this->merchant->id, 'name' => $this->merchant->name]),
            'program_name' => $this->program_name,
            'region' => $this->region,
            // An empty array would serialize as [] instead of {}: keep it an object for the frontend.
            'tracking_configuration' => (object) $this->tracking_configuration,
            'disclosure_text' => $this->disclosure_text,
            'status' => $this->status->value,
            'affiliate_links_count' => $this->whenCounted('affiliateLinks'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
