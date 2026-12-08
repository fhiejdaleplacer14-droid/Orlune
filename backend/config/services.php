<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    /*
    | Cloudinary: signed direct uploads from the admin app (the secret never leaves the server).
    | Uploads are limited to `folder` and `allowed_formats`; size is verified after upload.
    */
    'cloudinary' => [
        'cloud_name' => env('CLOUDINARY_CLOUD_NAME'),
        'api_key' => env('CLOUDINARY_API_KEY'),
        'api_secret' => env('CLOUDINARY_API_SECRET'),
        'folder' => env('CLOUDINARY_FOLDER', 'orlune'),
        'allowed_formats' => ['jpg', 'png', 'webp', 'avif'],
        'max_bytes' => 10 * 1024 * 1024,
    ],

    // The Next.js site's cache-refresh endpoint (frontend/src/app/api/revalidate/route.ts). Empty = no refresh calls.
    'frontend' => [
        'revalidate_url' => env('FRONTEND_REVALIDATE_URL'),
        'revalidate_secret' => env('REVALIDATE_SECRET'),
    ],

    // Day boundaries for analytics reports (the owner is in the Philippines).
    'reporting' => [
        'timezone' => env('REPORTING_TIMEZONE', 'Asia/Manila'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

];
