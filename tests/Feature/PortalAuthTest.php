<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PortalAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_portal_login_and_register_pages_render(): void
    {
        $this->get('/portal/login')->assertOk();
        $this->get('/portal/register')->assertOk();
    }

    public function test_customer_can_register_and_cannot_access_admin(): void
    {
        $response = $this->post('/portal/register', [
            'name' => 'Budi Santoso',
            'email' => 'budi@example.com',
            'phone' => '081234567890',
            'social_media' => '@budisantoso',
            'password' => 'rahasia123',
        ]);

        $response->assertRedirect('/catalog');
        $this->assertAuthenticated();

        $user = User::query()->where('email', 'budi@example.com')->firstOrFail();
        $this->assertSame('customer', $user->role);
        $this->assertSame('6281234567890', $user->phone);
        $this->assertFalse($user->is_verified);

        $this->get('/admin')->assertForbidden();
    }

    public function test_customer_can_login_and_logout(): void
    {
        User::query()->forceCreate([
            'name' => 'Siti Aminah',
            'email' => 'siti@example.com',
            'role' => 'customer',
            'branch' => 'Jakarta',
            'is_verified' => true,
            'password' => 'rahasia123',
        ]);

        $this->post('/portal/login', [
            'email' => 'siti@example.com',
            'password' => 'wrong-pass',
        ])->assertSessionHasErrors('email');
        $this->assertGuest();

        $this->post('/portal/login', [
            'email' => 'siti@example.com',
            'password' => 'rahasia123',
        ])->assertRedirect('/catalog');
        $this->assertAuthenticated();

        $this->post('/portal/logout')->assertRedirect('/catalog');
        $this->assertGuest();

        // Non-admin user cannot log in via admin /login
        $this->post('/login', [
            'email' => 'siti@example.com',
            'password' => 'rahasia123',
        ])->assertSessionHasErrors('email');
        $this->assertGuest();
    }

    public function test_register_rejects_non_digit_phone(): void
    {
        $this->post('/portal/register', [
            'name' => 'Andi',
            'email' => 'andi@example.com',
            'phone' => '--------',
            'password' => 'rahasia123',
        ])->assertSessionHasErrors('phone');
        $this->assertGuest();
    }
}
