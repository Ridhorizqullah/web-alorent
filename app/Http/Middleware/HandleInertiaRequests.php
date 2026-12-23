<?php

namespace App\Http\Middleware;

use App\Models\Setting;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user() ? [
                    'id' => $request->user()->id,
                    'name' => $request->user()->name,
                    'email' => $request->user()->email,
                    'role' => $request->user()->role,
                    'branch' => $request->user()->branch,
                    'is_verified' => $request->user()->is_verified,
                ] : null,
            ],
            'site' => [
                'businessName' => fn () => Setting::getValue('business_name', 'Alorent Camera & Equipment Rental'),
                'whatsappNumber' => fn () => Setting::getValue('whatsapp_number', '628139498943'),
                'instagram' => '@alorentcamera',
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'status' => fn () => $request->session()->get('status'),
            ],
        ];
    }
}
