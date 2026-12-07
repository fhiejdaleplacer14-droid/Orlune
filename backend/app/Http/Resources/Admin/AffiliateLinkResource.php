<?php

namespace App\Http\Resources\Admin;

use App\Models\AffiliateLink;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin AffiliateLink */
class AffiliateLinkResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'product_id' => $this->product_id,
            'affiliate_program_id' => $this->affiliate_program_id,
            'affiliate_program' => AffiliateProgramResource::make($this->whenLoaded('affiliateProgram')),
            'destination_url' => $this->destination_url,
            'tracking_label' => $this->tracking_label,
            'is_primary' => $this->is_primary,
            'status' => $this->status->value,
            'clicks_count' => $this->whenCounted('affiliateClicks'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
