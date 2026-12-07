<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('affiliate_programs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('merchant_id')->index()->constrained()->restrictOnDelete();
            $table->string('program_name');
            $table->string('region', 10)->nullable();
            // Tracking identifiers only (e.g. Amazon tag). Never API secrets.
            $table->jsonb('tracking_configuration')->default('{}');
            $table->text('disclosure_text')->nullable();
            $table->enum('status', ['active', 'inactive'])->default('active');
            $table->timestampsTz();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('affiliate_programs');
    }
};
