<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    /**
     * Supported application locales.
     *
     * @var list<string>
     */
    public const array SUPPORTED_LOCALES = ['en', 'ar'];

    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $candidate = $request->session()->get('locale')
            ?? $request->cookie('eatwhat_locale')
            ?? config('app.locale', 'en');

        $locale = is_string($candidate) && in_array($candidate, self::SUPPORTED_LOCALES, true)
            ? $candidate
            : 'en';

        App::setLocale($locale);

        return $next($request);
    }
}
