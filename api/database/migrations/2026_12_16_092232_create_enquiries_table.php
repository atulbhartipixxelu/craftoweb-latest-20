<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('enquiries')) {
            return;
        }

        Schema::create('enquiries', function (Blueprint $table) {
            $table->id();
            $table->string('first', 120);
            $table->string('last', 120)->nullable();
            $table->string('email', 190);
            $table->string('phone', 60)->nullable();
            $table->text('services')->nullable();
            $table->string('budget', 120)->nullable();
            $table->text('message');
            $table->boolean('mailed')->default(false);
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('enquiries');
    }
};