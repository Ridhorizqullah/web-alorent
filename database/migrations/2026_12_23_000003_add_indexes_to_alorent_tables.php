<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('items', function (Blueprint $table) {
            $table->index(['is_available', 'daily_price'], 'items_available_price_idx');
        });

        Schema::table('rental_inquiries', function (Blueprint $table) {
            $table->index('status', 'rental_inquiries_status_idx');
        });
    }

    public function down(): void
    {
        Schema::table('items', function (Blueprint $table) {
            $table->dropIndex('items_available_price_idx');
        });

        Schema::table('rental_inquiries', function (Blueprint $table) {
            $table->dropIndex('rental_inquiries_status_idx');
        });
    }
};
