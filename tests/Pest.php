<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

use function Pest\Laravel\actingAs;

pest()->extend(TestCase::class)
    ->use(RefreshDatabase::class)
    ->in('Feature');

/**
 * Authenticate a web session as the given user, or create a new factory user.
 */
function signIn(?User $user = null): User
{
    $account = $user ?? User::factory()->create();

    actingAs($account, 'web');

    return $account;
}
