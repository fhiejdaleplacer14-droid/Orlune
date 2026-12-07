<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->index()->constrained()->restrictOnDelete();
            $table->foreignId('brand_id')->nullable()->index()->constrained()->restrictOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('short_description', 300);
            $table->text('description');
            $table->text('editorial_review')->nullable();
            $table->jsonb('specifications')->default('[]');
            $table->jsonb('pros')->default('[]');
            $table->jsonb('cons')->default('[]');
            $table->unsignedSmallInteger('rating')->nullable();
            $table->string('meta_title')->nullable();
            $table->string('meta_description', 320)->nullable();
            $table->enum('status', ['draft', 'published', 'archived'])->default('draft');
            $table->timestampTz('published_at')->nullable();
            $table->timestampsTz();

            $table->index(['status', 'published_at']);
        });

        DB::statement('ALTER TABLE products ADD CONSTRAINT products_rating_range CHECK (rating IS NULL OR rating BETWEEN 1 AND 10)');
        DB::statement(<<<'SQL'
            ALTER TABLE products ADD COLUMN search_vector tsvector GENERATED ALWAYS AS (
                setweight(to_tsvector('english'::regconfig, coalesce(name, '')), 'A') ||
                setweight(to_tsvector('english'::regconfig, coalesce(short_description, '')), 'B') ||
                setweight(to_tsvector('english'::regconfig, coalesce(description, '')), 'C')
            ) STORED
        SQL);
        DB::statement('CREATE INDEX products_search_vector_index ON products USING GIN (search_vector)');
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
