<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateLocaleRequest;
use Illuminate\Http\RedirectResponse;

class LocaleController extends Controller
{
    public function __invoke(UpdateLocaleRequest $request): RedirectResponse
    {
        $locale = $request->string('locale')->toString();

        $request->session()->put('locale', $locale);

        return back()->withCookie(
            cookie('eatwhat_locale', $locale, 60 * 24 * 365),
        );
    }
}
