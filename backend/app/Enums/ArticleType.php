<?php

namespace App\Enums;

/** Editorial content types (brief §4.4). */
enum ArticleType: string
{
    use EnumValues;

    case Review = 'review';
    case BuyingGuide = 'buying_guide';
    case Comparison = 'comparison';
    case Recommendation = 'recommendation';
    case Lifestyle = 'lifestyle';
    case Tutorial = 'tutorial';
}
