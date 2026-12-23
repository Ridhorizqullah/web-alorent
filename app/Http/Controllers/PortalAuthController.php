<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\WhatsAppMessageFormatter;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PortalAuthController extends Controller
{
    public function showLogin(): Response|RedirectResponse
    {
        if (Auth::check()) {
            return redirect()->route(Auth::user()->isAdmin() ? 'admin.dashboard' : 'catalog');
        }

        return Inertia::render('Portal/Login');
    }

    public function login(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        if (Auth::attempt($credentials, $request->boolean('remember'))) {
            $request->session()->regenerate();

            $target = $request->user()?->isAdmin()
                ? route('admin.dashboard')
                : route('catalog');

            return redirect()->intended($target);
        }

        return back()->withErrors([
            'email' => 'Email atau password tidak sesuai.',
        ])->onlyInput('email');
    }

    public function showRegister(): Response|RedirectResponse
    {
        if (Auth::check()) {
            return redirect()->route(Auth::user()->isAdmin() ? 'admin.dashboard' : 'catalog');
        }

        return Inertia::render('Portal/Register');
    }

    public function register(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'string', 'email', 'max:160', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'min:8', 'max:25', 'regex:/^(?=.*\d)[0-9+\-\s()]{8,25}$/'],
            'social_media' => ['nullable', 'string', 'max:120'],
            'password' => ['required', 'string', 'min:6', 'max:100'],
        ], [
            'name.required' => 'Nama lengkap wajib diisi.',
            'email.required' => 'Email wajib diisi.',
            'email.unique' => 'Email ini sudah terdaftar.',
            'phone.regex' => 'Format nomor telepon tidak valid.',
            'password.min' => 'Password minimal 6 karakter.',
        ]);

        $user = User::query()->forceCreate([
            'name' => strip_tags($data['name']),
            'email' => strtolower(trim($data['email'])),
            'phone' => ! empty($data['phone']) ? WhatsAppMessageFormatter::normalizePhone($data['phone']) : null,
            'social_media' => ! empty($data['social_media']) ? strip_tags(trim($data['social_media'])) : null,
            'role' => 'customer',
            'is_verified' => false,
            'password' => $data['password'],
        ]);

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->route('catalog')->with(
            'success',
            'Akun berhasil dibuat. Menunggu verifikasi admin.'
        );
    }

    public function showForgotPassword(): Response
    {
        return Inertia::render('Portal/ForgotPassword');
    }

    public function sendResetLink(Request $request): RedirectResponse
    {
        $request->validate([
            'email' => ['required', 'email'],
        ], [
            'email.required' => 'Email wajib diisi.',
            'email.email' => 'Format email tidak valid.',
        ]);

        Password::sendResetLink($request->only('email'));

        // Always return generic status so email enumeration is not possible.
        return back()->with(
            'status',
            'Jika email terdaftar, link reset password telah dikirim ke kotak masuk Anda.'
        );
    }

    public function showResetPassword(Request $request, string $token): Response
    {
        return Inertia::render('Portal/ResetPassword', [
            'token' => $token,
            'email' => (string) $request->query('email', ''),
        ]);
    }

    public function resetPassword(Request $request): RedirectResponse
    {
        $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'string', 'min:6', 'confirmed'],
        ], [
            'password.min' => 'Password baru minimal 6 karakter.',
            'password.confirmed' => 'Konfirmasi password tidak cocok.',
        ]);

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function (User $user, string $password) {
                $user->forceFill([
                    'password' => $password,
                    'remember_token' => Str::random(60),
                ])->save();

                event(new PasswordReset($user));
            }
        );

        if ($status === Password::PasswordReset) {
            return redirect()->route('portal.login')->with(
                'status',
                'Password berhasil diperbarui. Silakan masuk dengan password baru.'
            );
        }

        return back()->withErrors([
            'email' => 'Link reset password tidak valid atau sudah kedaluwarsa.',
        ]);
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('catalog');
    }
}
