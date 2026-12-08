<?php

namespace App\Models;

use App\Models\Concerns\RecordsAdminChanges;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\DB;

/** A Cloudinary asset. Binary files are never stored in PostgreSQL. */
#[Fillable(['cloudinary_public_id', 'secure_url', 'format', 'width', 'height', 'bytes', 'alt_text', 'uploaded_by'])]
class Media extends Model
{
    use HasFactory, RecordsAdminChanges;

    protected $table = 'media';

    /** Every column that points at a media row. Keep in sync with migrations that add one. */
    public const REFERENCES = [
        'categories' => 'image_media_id',
        'brands' => 'logo_media_id',
        'merchants' => 'logo_media_id',
        'product_images' => 'media_id',
        'articles' => 'cover_media_id',
        'collections' => 'cover_media_id',
    ];

    /** @return BelongsTo<User, $this> */
    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    /**
     * Whether any product, category, brand, merchant, article or collection still uses this image,
     * including images placed inside article text (matched by their Cloudinary URL).
     */
    public function isInUse(): bool
    {
        return collect(self::REFERENCES)->contains(
            fn (string $column, string $table): bool => DB::table($table)->where($column, $this->getKey())->exists()
        ) || DB::table('articles')->whereLike('content', '%'.addcslashes($this->cloudinary_public_id, '\\%_').'%')->exists();
    }

    public function activityLabel(): string
    {
        return $this->alt_text ?: $this->cloudinary_public_id;
    }
}
