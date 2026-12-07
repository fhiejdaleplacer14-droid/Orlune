<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('articles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->index()->constrained()->restrictOnDelete();
            $table->foreignId('category_id')->nullable()->index()->constrained()->restrictOnDelete();
            $table->enum('type', ['review', 'buying_guide', 'comparison', 'recommendation', 'lifestyle', 'tutorial'])->index();
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('excerpt', 500);
            $table->text('content');
            $table->foreignId('cover_media_id')->nullable()->index()->constrained('media')->nullOnDelete();
            $table->string('meta_title')->nullable();
            $table->string('meta_description', 320)->nullable();
            $table->unsignedSmallInteger('reading_time_minutes')->default(1);
            $table->enum('status', ['draft', 'scheduled', 'published', 'archived'])->default('draft');
            $table->timestampTz('published_at')->nullable();
            $table->timestampsTz();

            $table->index(['status', 'published_at']);
        });

        DB::statement(<<<'SQL'
            ALTER TABLE articles ADD COLUMN search_vector tsvector GENERATED ALWAYS AS (
                setweight(to_tsvector('english'::regconfig, coalesce(title, '')), 'A') ||
                setweight(to_tsvector('english'::regconfig, coalesce(excerpt, '')), 'B') ||
                setweight(to_tsvector('english'::regconfig, coalesce(content, '')), 'C')
            ) STORED
        SQL);
        DB::statement('CREATE INDEX articles_search_vector_index ON articles USING GIN (search_vector)');
    }

    public function down(): void
    {
        Schema::dropIfExists('articles');
    }
};
