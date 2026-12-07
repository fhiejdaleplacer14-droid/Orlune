<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Outbound click event. A click is NOT a purchase; revenue comes from affiliate program reports. */
#[Fillable(['product_id', 'affiliate_link_id', 'article_id', 'clicked_at', 'referrer_host', 'source', 'anonymous_session_id'])]
class AffiliateClick extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected function casts(): array
    {
        return ['clicked_at' => 'datetime'];
    }

    /** @return BelongsTo<Product, $this> */
    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    /** @return BelongsTo<AffiliateLink, $this> */
    public function affiliateLink(): BelongsTo
    {
        return $this->belongsTo(AffiliateLink::class);
    }

    /** @return BelongsTo<Article, $this> */
    public function article(): BelongsTo
    {
        return $this->belongsTo(Article::class);
    }
}
