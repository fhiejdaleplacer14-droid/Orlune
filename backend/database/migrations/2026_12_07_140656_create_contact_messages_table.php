<?php

use App\Enums\ContactTopic;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Messages from the public contact form. Read in the admin from Phase 5.
 * No IP address or user agent is stored: rate limiting happens in the cache, not here.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contact_messages', function (Blueprint $table) {
            $table->id();
            $table->string('name', 100);
            $table->string('email', 254);
            $table->enum('topic', ContactTopic::values());
            $table->text('message');
            $table->timestampTz('read_at')->nullable();
            $table->timestampsTz();

            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('contact_messages');
    }
};
