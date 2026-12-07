<?php

namespace App\Enums;

/** Lifecycle of articles. Scheduled = published_at in the future. */
enum ArticleStatus: string
{
    use EnumValues;

    case Draft = 'draft';
    case Scheduled = 'scheduled';
    case Published = 'published';
    case Archived = 'archived';
}
