<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    /**
     * Memastikan pengguna yang login memiliki salah satu role yang diizinkan.
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user('api') ?? $request->user();

        if (! $user) {
            return response()->json([
                'message' => 'Sesi tidak valid atau telah berakhir. Silakan login kembali.',
            ], 401);
        }

        if (! empty($roles) && ! in_array($user->role, $roles, true)) {
            return response()->json([
                'message' => 'Akses ditolak. Fitur ini hanya tersedia untuk role: '.implode(', ', $roles).'.',
            ], 403);
        }

        return $next($request);
    }
}
