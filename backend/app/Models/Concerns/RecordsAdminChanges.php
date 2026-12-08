<?php

namespace App\Models\Concerns;

use App\Models\AdminActivity;
use App\Support\PublicSiteCache;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

/**
 * For records managed in the admin: every create, update and delete made by a signed-in admin
 * is written to the activity log, and the public site is asked to refresh its cached pages.
 * Seeders, tests without a user, and public requests change nothing here.
 */
trait RecordsAdminChanges
{
    protected static function bootRecordsAdminChanges(): void
    {
        static::created(fn (self $model) => $model->recordAdminChange('created'));
        static::updated(fn (self $model) => $model->recordAdminChange($model->updateAction()));
        static::deleted(fn (self $model) => $model->recordAdminChange('deleted'));
    }

    /** Name shown in the activity log. */
    public function activityLabel(): string
    {
        // Raw attributes: strict mode forbids reading an attribute the model doesn't have.
        $attributes = $this->getAttributes();

        return (string) ($attributes['name'] ?? $attributes['title'] ?? '#'.$this->getKey());
    }

    public function recordAdminChange(string $action): void
    {
        $user = Auth::guard('web')->user();
        if ($user === null) {
            return;
        }

        AdminActivity::create([
            'user_id' => $user->getAuthIdentifier(),
            'action' => $action,
            'subject_type' => Str::snake(class_basename($this)),
            'subject_id' => $this->getKey(),
            'subject_label' => Str::limit($this->activityLabel(), 250),
        ]);

        app(PublicSiteCache::class)->refreshSoon();
    }

    /** A status change is logged as what it means ("published", "archived"); anything else as "updated". */
    private function updateAction(): string
    {
        if (! $this->wasChanged('status')) {
            return 'updated';
        }

        $status = $this->getAttribute('status');
        $value = $status instanceof \BackedEnum ? $status->value : (string) $status;

        return match ($value) {
            'published', 'scheduled', 'archived' => $value,
            'draft' => 'unpublished',
            default => 'updated',
        };
    }
}
