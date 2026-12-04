<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class JwtMiddleware
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $authHeader = $request->header('Authorization', '');

        if (! str_starts_with($authHeader, 'Bearer ')) {
            return response()->json(['message' => 'Token no proporcionado'], 401);
        }

        $token = substr($authHeader, 7);
        $payload = $this->decodeAndVerify($token);

        if ($payload === null) {
            return response()->json(['message' => 'Token invalido o expirado'], 401);
        }

        if ($roles !== [] && ! in_array($payload['role'] ?? '', $roles, true)) {
            return response()->json(['message' => 'No tienes permisos para esta accion'], 403);
        }

        $request->attributes->set('jwt_user', $payload);

        return $next($request);
    }

    private function decodeAndVerify(string $token): ?array
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }

        [$headerB64, $payloadB64, $sigB64] = $parts;

        $header = json_decode($this->base64UrlDecode($headerB64), true);
        if (! is_array($header) || ($header['alg'] ?? null) !== 'HS256') {
            return null;
        }

        $secret = env('JWT_SECRET', 'super_secreto_jwt_practica');
        $expectedSig = hash_hmac('sha256', "{$headerB64}.{$payloadB64}", $secret, true);
        $actualSig = $this->base64UrlDecode($sigB64);

        if ($actualSig === false || ! hash_equals($expectedSig, $actualSig)) {
            return null;
        }

        $payload = json_decode($this->base64UrlDecode($payloadB64), true);
        if (! is_array($payload)) {
            return null;
        }

        if (isset($payload['exp']) && $payload['exp'] < time()) {
            return null;
        }

        return $payload;
    }

    private function base64UrlDecode(string $input): string|false
    {
        $remainder = strlen($input) % 4;
        if ($remainder > 0) {
            $input .= str_repeat('=', 4 - $remainder);
        }

        return base64_decode(strtr($input, '-_', '+/'), true);
    }
}
