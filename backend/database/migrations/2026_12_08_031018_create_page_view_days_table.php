<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * Page views as daily totals: one row per day, page, and the site the visitor came from.
 * No IP address, cookie or visitor ID is stored, so the table holds no personal data.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('page_view_days', function (Blueprint $table) {
            $table->id();
            $table->date('day');
            $table->string('page_type', 20);
            // The product, article, collection, category or brand shown; null for list pages.
            $table->unsignedBigInteger('subject_id')->nullable();
            $table->string('referrer_host')->nullable();
            $table->unsignedInteger('views')->default(0);
            $table->index(['page_type', 'subject_id']);
        });

        // NULLS NOT DISTINCT (PostgreSQL 15+) so rows without a subject or referrer still collapse into one counter.
        DB::statement('CREATE UNIQUE INDEX page_view_days_counter_unique ON page_view_days (day, page_type, subject_id, referrer_host) NULLS NOT DISTINCT');
    }

    public function down(): void
    {
        Schema::dropIfExists('page_view_days');
    }
};
