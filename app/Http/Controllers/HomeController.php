<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(Request $request): Response
    {
        if ($request->user() !== null) {
            return Inertia::render('Dashboard');
        }

        return Inertia::render('Welcome');
    }
}
