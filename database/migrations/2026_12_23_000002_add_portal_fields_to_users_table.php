<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role', 24)->default('customer')->after('email');
            $table->string('phone', 32)->nullable()->after('role');
            $table->string('social_media', 120)->nullable()->after('phone');
            $table->string('branch', 64)->nullable()->after('social_media');
            $table->boolean('is_verified')->default(false)->after('branch');
        });

        // Preserve existing seeded admin accounts when introducing customer role.
        DB::table('users')->update([
            'role' => 'admin',
            'is_verified' => true,
        ]);
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'phone', 'social_media', 'branch', 'is_verified']);
        });
    }
};
