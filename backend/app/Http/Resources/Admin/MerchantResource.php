<?php

namespace App\Http\Resources\Admin;

use App\Models\Merchant;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Merchant */
class MerchantResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'website_url' => $this->website_url,
            'status' => $this->status->value,
            'logo_media_id' => $this->logo_media_id,
            'logo' => MediaResource::make($this->whenLoaded('logo')),
            'affiliate_programs_count' => $this->whenCounted('affiliatePrograms'),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
