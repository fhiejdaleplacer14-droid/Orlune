<?php

namespace App\Enums;

/** Merchants, affiliate programs and affiliate links. */
enum ActiveStatus: string
{
    use EnumValues;

    case Active = 'active';
    case Inactive = 'inactive';
}
