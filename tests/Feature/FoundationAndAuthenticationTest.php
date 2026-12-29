<?php

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Inertia\Testing\AssertableInertia as Assert;

use function Pest\Laravel\assertAuthenticated;
use function Pest\Laravel\assertDatabaseHas;
use function Pest\Laravel\assertGuest;
use function Pest\Laravel\from;
use function Pest\Laravel\get;
use function Pest\Laravel\patch;
use function Pest\Laravel\post;
use function Pest\Laravel\put;

it('renders Welcome for guests and Dashboard for authenticated users on home route', function (): void {
    get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('Welcome')
            ->where('locale', 'en')
            ->where('direction', 'ltr'));

    $user = signIn();

    get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('Dashboard')
            ->where('auth.user.id', $user->id));
});

it('serves the temporary ui showcase route outside production', function (): void {
    get(route('ui-showcase'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->component('UiShowcase'));
});

it('registers a new user and logs them in', function (): void {
    post(route('register.store'), [
        'name'                  => 'Nora Hassan',
        'email'                 => 'nora@example.com',
        'password'              => 'Str0ngPass!23',
        'password_confirmation' => 'Str0ngPass!23',
    ])->assertRedirect(route('home'));

    assertAuthenticated();
    assertDatabaseHas('users', [
        'name'  => 'Nora Hassan',
        'email' => 'nora@example.com',
    ]);
});

it('validates registration fields and rejects duplicate emails', function (): void {
    User::factory()->create(['email' => 'taken@example.com']);

    post(route('register.store'), [])
        ->assertSessionHasErrors(['name', 'email', 'password']);

    post(route('register.store'), [
        'name'                  => 'Duplicate',
        'email'                 => 'taken@example.com',
        'password'              => 'secret123',
        'password_confirmation' => 'mismatch',
    ])->assertSessionHasErrors(['email', 'password']);

    assertGuest();
});

it('authenticates valid credentials, rejects invalid ones, and rate limits login', function (): void {
    $user = User::factory()->create([
        'email'    => 'cook@example.com',
        'password' => 'valid-password',
    ]);

    post(route('login.store'), [
        'email'    => 'cook@example.com',
        'password' => 'valid-password',
    ])->assertRedirect(route('home'));

    assertAuthenticated();
    post(route('logout'))->assertRedirect(route('home'));
    assertGuest();

    foreach (range(1, 5) as $attempt) {
        post(route('login.store'), [
            'email'    => 'throttled@example.com',
            'password' => 'wrong-password',
        ])->assertSessionHasErrors('email');
    }

    post(route('login.store'), [
        'email'    => 'throttled@example.com',
        'password' => 'wrong-password',
    ])->assertTooManyRequests();

    expect($user->fresh())->not->toBeNull();
});

it('redirects guests away from auth routes and authenticated users away from guest routes', function (): void {
    get(route('settings.index'))->assertRedirect(route('login'));
    get(route('dashboard'))->assertRedirect(route('login'));

    signIn();

    get(route('login'))->assertRedirect(route('home'));
    get(route('register'))->assertRedirect(route('home'));
    get(route('dashboard'))->assertRedirect(route('home'));
});

it('sends password reset notifications and resets password with a valid token', function (): void {
    Notification::fake();

    $user = User::factory()->create([
        'email'    => 'chef@example.com',
        'password' => 'old-password',
    ]);

    post(route('password.email'), ['email' => 'chef@example.com'])
        ->assertSessionHas('status');

    Notification::assertSentTo($user, ResetPassword::class);

    $token = Password::createToken($user);

    post(route('password.store'), [
        'token'                 => 'invalid-token',
        'email'                 => 'chef@example.com',
        'password'              => 'new-password-123',
        'password_confirmation' => 'new-password-123',
    ])->assertSessionHasErrors('email');

    post(route('password.store'), [
        'token'                 => $token,
        'email'                 => 'chef@example.com',
        'password'              => 'new-password-123',
        'password_confirmation' => 'new-password-123',
    ])->assertRedirect(route('login'));

    expect(Hash::check('new-password-123', $user->fresh()->password))->toBeTrue();
});

it('updates user profile and password from settings', function (): void {
    $other = User::factory()->create(['email' => 'other@example.com']);
    $user = signIn(User::factory()->create([
        'email'    => 'me@example.com',
        'password' => 'initial-password',
    ]));

    get(route('settings.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page->component('Settings'));

    from(route('settings.index'))
        ->patch(route('settings.profile.update'), [
            'name'  => 'Updated Name',
            'email' => $other->email,
        ])
        ->assertSessionHasErrors('email');

    patch(route('settings.profile.update'), [
        'name'  => 'Updated Name',
        'email' => 'updated@example.com',
    ])->assertSessionHas('status', 'profile-updated');

    $user->refresh();
    expect($user->name)->toBe('Updated Name')
        ->and($user->email)->toBe('updated@example.com')
        ->and($user->email_verified_at)->toBeNull();

    put(route('settings.password.update'), [
        'current_password'      => 'wrong-password',
        'password'              => 'updated-password-123',
        'password_confirmation' => 'updated-password-123',
    ])->assertSessionHasErrors('current_password');

    put(route('settings.password.update'), [
        'current_password'      => 'initial-password',
        'password'              => 'updated-password-123',
        'password_confirmation' => 'updated-password-123',
    ])->assertSessionHas('status', 'password-updated');

    expect(Hash::check('updated-password-123', $user->fresh()->password))->toBeTrue();
});

it('persists locale switches and shares rtl direction for Arabic', function (): void {
    post(route('locale.update'), ['locale' => 'fr'])
        ->assertSessionHasErrors('locale');

    post(route('locale.update'), ['locale' => 'ar'])
        ->assertCookie('eatwhat_locale', 'ar')
        ->assertSessionHas('locale', 'ar');

    get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('locale', 'ar')
            ->where('direction', 'rtl'));
});
