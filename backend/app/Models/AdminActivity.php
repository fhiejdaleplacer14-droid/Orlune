<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** One admin change: who did it, what happened, and to which record. */
#[Fillable(['user_id', 'action', 'subject_type', 'subject_id', 'subject_label'])]
class AdminActivity extends Model
{
    const UPDATED_AT = null;

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
