<?php

namespace App\Enums;

/** Hidden categories are kept but not shown publicly. */
enum CategoryStatus: string
{
    use EnumValues;

    case Active = 'active';
    case Hidden = 'hidden';
}
