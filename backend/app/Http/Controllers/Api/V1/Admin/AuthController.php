<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\LoginRequest;
use App\Http\Resources\Admin\AdminUserResource;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

/** Session login for the admin SPA. Visitors never have accounts; admins are created by seeder or by an admin. */
class AuthController extends Controller
{
    public function login(LoginRequest $request): AdminUserResource
    {
        // Sanctum only starts a session for requests from the admin frontend (stateful domains).
        abort_unless($request->hasSession(), Response::HTTP_FORBIDDEN, 'Sign in from the ORLUNE admin app.');

        if (! Auth::guard('web')->attempt($request->validated())) {
            throw ValidationException::withMessages(['email' => __('auth.failed')]);
        }

        // New session id after login prevents session fixation.
        $request->session()->regenerate();

        return AdminUserResource::make(Auth::guard('web')->user());
    }

    public function logout(Request $request): Response
    {
        Auth::guard('web')->logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }

    public function me(Request $request): AdminUserResource
    {
        return AdminUserResource::make($request->user());
    }
}
