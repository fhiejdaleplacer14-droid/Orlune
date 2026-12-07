<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** A Cloudinary asset. Binary files are never stored in PostgreSQL. */
#[Fillable(['cloudinary_public_id', 'secure_url', 'format', 'width', 'height', 'bytes', 'alt_text', 'uploaded_by'])]
class Media extends Model
{
    use HasFactory;

    protected $table = 'media';

    /** @return BelongsTo<User, $this> */
    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
