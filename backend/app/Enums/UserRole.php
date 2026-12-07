<?php

namespace App\Enums;

/** Admin users. Editors write content; admins also manage affiliates and settings. */
enum UserRole: string
{
    use EnumValues;

    case Admin = 'admin';
    case Editor = 'editor';
}
