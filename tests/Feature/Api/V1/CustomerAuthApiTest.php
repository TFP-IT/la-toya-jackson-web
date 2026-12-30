<?php

namespace Tests\Feature\Api\V1;

use App\Models\AuthOtp;
use App\Models\User;
use App\Notifications\OtpCodeNotification;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class CustomerAuthApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Role::findOrCreate('customer', 'web');
        Role::findOrCreate('creator', 'web');
    }

    public function test_customer_can_register_and_receives_sanctum_token(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Amina Rahman',
            'email' => 'amina@example.com',
            'country' => 'Bangladesh',
            'password' => 'SecretPass123!',
            'password_confirmation' => 'SecretPass123!',
            'device_name' => 'iPhone 16',
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.token_type', 'Bearer')
            ->assertJsonPath('data.abilities', ['customer:read', 'customer:write'])
            ->assertJsonPath('data.user.email', 'amina@example.com')
            ->assertJsonPath('data.user.roles', ['customer']);

        $this->assertNotEmpty($response->json('data.token'));

        $user = User::where('email', 'amina@example.com')->firstOrFail();
        $this->assertTrue($user->hasRole('customer'));
    }

    public function test_register_rejects_duplicate_email(): void
    {
        User::factory()->create(['email' => 'existing@example.com']);

        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Duplicate User',
            'email' => 'existing@example.com',
            'password' => 'SecretPass123!',
            'password_confirmation' => 'SecretPass123!',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);
    }

    public function test_customer_can_login_with_valid_credentials(): void
    {
        $user = User::factory()->create([
            'email' => 'login@example.com',
            'password' => Hash::make('Password123!'),
            'status' => 'active',
        ]);
        $user->assignRole('customer');

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'login@example.com',
            'password' => 'Password123!',
            'device_name' => 'Android App',
        ]);

        $response->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.token_type', 'Bearer')
            ->assertJsonPath('data.user.id', $user->id);

        $this->assertNotEmpty($response->json('data.token'));
    }

    public function test_login_fails_with_wrong_password(): void
    {
        User::factory()->create([
            'email' => 'wrong@example.com',
            'password' => Hash::make('CorrectPass123!'),
        ]);

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'wrong@example.com',
            'password' => 'WrongPass123!',
        ]);

        $response->assertUnauthorized()
            ->assertJsonPath('success', false);
    }

    public function test_inactive_customer_cannot_login(): void
    {
        User::factory()->create([
            'email' => 'blocked@example.com',
            'password' => Hash::make('Password123!'),
            'status' => 'suspended',
        ]);

        $response = $this->postJson('/api/v1/auth/login', [
            'email' => 'blocked@example.com',
            'password' => 'Password123!',
        ]);

        $response->assertForbidden()
            ->assertJsonPath('success', false);
    }

    public function test_otp_send_and_verify_creates_new_customer_and_issues_token(): void
    {
        Notification::fake();

        $sendResponse = $this->postJson('/api/v1/auth/otp/send', [
            'email' => 'otpnew@example.com',
        ]);

        $sendResponse->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.email', 'otpnew@example.com')
            ->assertJsonPath('data.expires_in_minutes', 10);

        $capturedCode = null;

        Notification::assertSentOnDemand(
            OtpCodeNotification::class,
            function (OtpCodeNotification $notification) use (&$capturedCode): bool {
                $capturedCode = $notification->code;

                return true;
            },
        );

        $this->assertNotNull($capturedCode);

        $verifyResponse = $this->postJson('/api/v1/auth/otp/verify', [
            'email' => 'otpnew@example.com',
            'code' => $capturedCode,
            'device_name' => 'Mobile OTP',
        ]);

        $verifyResponse->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.is_new_user', true)
            ->assertJsonPath('data.user.email', 'otpnew@example.com')
            ->assertJsonPath('data.user.roles', ['customer']);

        $this->assertNotEmpty($verifyResponse->json('data.token'));
        $this->assertDatabaseMissing('auth_otps', ['email' => 'otpnew@example.com']);
    }

    public function test_otp_verify_rejects_invalid_code_and_locks_after_max_attempts(): void
    {
        AuthOtp::create([
            'email' => 'lock@example.com',
            'code_hash' => Hash::make('123456'),
            'expires_at' => now()->addMinutes(10),
            'attempts' => 4,
        ]);

        $this->postJson('/api/v1/auth/otp/verify', [
            'email' => 'lock@example.com',
            'code' => '000000',
        ])->assertUnprocessable()
            ->assertJsonPath('success', false);

        $this->postJson('/api/v1/auth/otp/verify', [
            'email' => 'lock@example.com',
            'code' => '123456',
        ])->assertUnprocessable()
            ->assertJsonPath('success', false);

        $this->assertDatabaseMissing('auth_otps', ['email' => 'lock@example.com']);
    }

    public function test_me_requires_authentication(): void
    {
        $this->getJson('/api/v1/auth/me')
            ->assertUnauthorized();
    }

    public function test_me_returns_authenticated_customer_with_roles_and_loyalty(): void
    {
        $user = User::factory()->create([
            'points_balance' => 600,
            'status' => 'active',
        ]);
        $user->assignRole('customer');

        $token = $user->createToken('test-device', ['customer:read', 'customer:write'])->plainTextToken;

        $this->withToken($token)
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.id', $user->id)
            ->assertJsonPath('data.user.roles', ['customer'])
            ->assertJsonPath('data.user.loyalty.current_tier.key', 'backstage')
            ->assertJsonPath('data.token_abilities', ['customer:read', 'customer:write']);
    }

    public function test_deactivated_user_is_blocked_and_current_token_is_revoked(): void
    {
        $user = User::factory()->create(['status' => 'active']);
        $accessToken = $user->createToken('revoked-device', ['customer:read', 'customer:write']);

        $user->update(['status' => 'suspended']);

        $this->withToken($accessToken->plainTextToken)
            ->getJson('/api/v1/auth/me')
            ->assertForbidden()
            ->assertJsonPath('success', false);

        $this->assertDatabaseMissing('personal_access_tokens', ['id' => $accessToken->accessToken->id]);
    }

    public function test_logout_revokes_only_current_token_and_logout_all_revokes_everything(): void
    {
        $user = User::factory()->create(['status' => 'active']);
        $tokenA = $user->createToken('device-a', ['customer:read', 'customer:write'])->plainTextToken;
        $tokenB = $user->createToken('device-b', ['customer:read', 'customer:write'])->plainTextToken;
        $tokenC = $user->createToken('device-c', ['customer:read', 'customer:write'])->plainTextToken;

        $this->withToken($tokenA)
            ->postJson('/api/v1/auth/logout')
            ->assertOk()
            ->assertJsonPath('success', true);

        $this->assertSame(2, $user->tokens()->count());

        $this->withToken($tokenB)
            ->postJson('/api/v1/auth/logout-all')
            ->assertOk()
            ->assertJsonPath('data.revoked_tokens', 2);

        $this->assertSame(0, $user->tokens()->count());
        $this->assertNotEmpty($tokenC);
    }

    public function test_user_can_list_tokens_and_cannot_revoke_another_users_token(): void
    {
        $user = User::factory()->create(['status' => 'active']);
        $otherUser = User::factory()->create(['status' => 'active']);

        $userToken = $user->createToken('mine', ['customer:read', 'customer:write']);
        $otherToken = $otherUser->createToken('theirs', ['customer:read', 'customer:write']);

        $this->withToken($userToken->plainTextToken)
            ->getJson('/api/v1/auth/tokens')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'mine')
            ->assertJsonPath('data.0.is_current', true);

        $this->withToken($userToken->plainTextToken)
            ->deleteJson("/api/v1/auth/tokens/{$otherToken->accessToken->id}")
            ->assertNotFound();

        $this->assertDatabaseHas('personal_access_tokens', ['id' => $otherToken->accessToken->id]);
    }

    public function test_profile_update_respects_token_abilities(): void
    {
        $user = User::factory()->create(['name' => 'Old Name', 'status' => 'active']);
        $readOnlyToken = $user->createToken('read-only', ['customer:read'])->plainTextToken;
        $writeToken = $user->createToken('read-write', ['customer:read', 'customer:write'])->plainTextToken;

        $this->withToken($readOnlyToken)
            ->getJson('/api/v1/profile')
            ->assertOk()
            ->assertJsonPath('data.name', 'Old Name');

        $this->withToken($readOnlyToken)
            ->putJson('/api/v1/profile', ['name' => 'Blocked Update'])
            ->assertForbidden();

        $this->app['auth']->forgetGuards();

        $this->withToken($writeToken)
            ->putJson('/api/v1/profile', [
                'name' => 'New Name',
                'phone' => '+8801700000000',
                'country' => 'Bangladesh',
            ])
            ->assertOk()
            ->assertJsonPath('data.name', 'New Name')
            ->assertJsonPath('data.phone', '+8801700000000');
    }

    public function test_email_is_normalized_before_validation(): void
    {
        $this->postJson('/api/v1/auth/register', [
            'name' => 'Normalized User',
            'email' => '  Mixed.Case@Example.COM  ',
            'password' => 'SecretPass123!',
            'password_confirmation' => 'SecretPass123!',
        ])->assertCreated()
            ->assertJsonPath('data.user.email', 'mixed.case@example.com');

        $this->postJson('/api/v1/auth/login', [
            'email' => '  MIXED.CASE@example.com ',
            'password' => 'SecretPass123!',
        ])->assertOk()
            ->assertJsonPath('data.user.email', 'mixed.case@example.com');
    }
}
