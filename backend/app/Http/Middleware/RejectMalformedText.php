<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Answers 400 when the address or its query holds text that isn't valid UTF-8. Such text can't be
 * searched for or echoed back as JSON, and would otherwise end in a server error.
 */
class RejectMalformedText
{
    public function handle(Request $request, Closure $next): Response
    {
        if (! $this->isValid(rawurldecode($request->getPathInfo())) || ! $this->isValid($request->query->all())) {
            return response()->json(['message' => 'Bad request.'], 400);
        }

        return $next($request);
    }

    private function isValid(mixed $value): bool
    {
        if (is_array($value)) {
            foreach ($value as $key => $item) {
                if (! $this->isValid((string) $key) || ! $this->isValid($item)) {
                    return false;
                }
            }

            return true;
        }

        return ! is_string($value) || mb_check_encoding($value, 'UTF-8');
    }
}
