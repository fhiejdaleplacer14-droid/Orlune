<?php

namespace App\Enums;

/** Lifecycle of products and collections. */
enum PublishStatus: string
{
    use EnumValues;

    case Draft = 'draft';
    case Published = 'published';
    case Archived = 'archived';
}
