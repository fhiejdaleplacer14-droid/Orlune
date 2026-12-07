<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('affiliate_links', function (Blueprint $table) {
            $table->id();
            $table->foreignId('product_id')->index()->constrained()->cascadeOnDelete();
            $table->foreignId('affiliate_program_id')->index()->constrained()->restrictOnDelete();
            $table->text('destination_url');
            $table->string('tracking_label')->nullable();
            $table->boolean('is_primary')->default(false);
            $table->enum('status', ['active', 'inactive'])->default('active');
            $table->timestampsTz();
        });

        DB::statement("ALTER TABLE affiliate_links ADD CONSTRAINT affiliate_links_https_only CHECK (destination_url LIKE 'https://%')");
        // At most one primary link per product.
        DB::statement('CREATE UNIQUE INDEX affiliate_links_one_primary_per_product ON affiliate_links (product_id) WHERE is_primary');
    }

    public function down(): void
    {
        Schema::dropIfExists('affiliate_links');
    }
};
