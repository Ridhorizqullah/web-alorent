<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('rental_inquiries', function (Blueprint $table) {
            $table->index('start_date', 'rental_inquiries_start_date_idx');
        });
    }

    public function down(): void
    {
        Schema::table('rental_inquiries', function (Blueprint $table) {
            $table->dropIndex('rental_inquiries_start_date_idx');
        });
    }
};
