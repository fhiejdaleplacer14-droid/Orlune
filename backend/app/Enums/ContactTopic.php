<?php

namespace App\Enums;

/** What a contact form message is about. */
enum ContactTopic: string
{
    use EnumValues;

    case General = 'general';
    case ProductSuggestion = 'product_suggestion';
    case Correction = 'correction';
    case Partnership = 'partnership';
}
