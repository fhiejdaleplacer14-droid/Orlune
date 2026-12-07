<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Append-only event log. No IP addresses or other personal data (brief §8).
        Schema::create('affiliate_clicks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->nullable()->index()->constrained()->nullOnDelete();
            $table->foreignId('affiliate_link_id')->nullable()->index()->constrained()->nullOnDelete();
            $table->foreignId('article_id')->nullable()->index()->constrained()->nullOnDelete();
            $table->timestampTz('clicked_at')->useCurrent()->index();
            $table->string('referrer_host')->nullable();
            $table->string('source', 50)->nullable();
            $table->uuid('anonymous_session_id')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('affiliate_clicks');
    }
};
