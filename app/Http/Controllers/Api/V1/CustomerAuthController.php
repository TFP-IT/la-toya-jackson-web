<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ApiResponses;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Auth\LoginRequest;
use App\Http\Requests\Api\V1\Auth\RegisterRequest;
use App\Http\Requests\Api\V1\Auth\SendOtpRequest;
use App\Http\Requests\Api\V1\Auth\VerifyOtpRequest;
use App\Http\Resources\Api\V1\CustomerResource;
use App\Http\Resources\Api\V1\TokenResource;
use App\Models\User;
use App\Services\Auth\CustomerOtpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class CustomerAuthController extends Controller
{
    use ApiResponses;

    /**
     * @var list<string>
     */
    private const CUSTOMER_TOKEN_ABILITIES = [
        'customer:read',
        'customer:write',
    ];

    public function __construct(
        private readonly CustomerOtpService $otpService,
    ) {}

    public function register(RegisterRequest $request): JsonResponse
    {
        $data = $request->validated();

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'country' => $data['country'] ?? null,
            'password' => $data['password'],
            'role' => 'customer',
            'status' => 'active',
            'membership_tier' => 'citizen',
            'points_balance' => 0,
            'anniversary_credit_balance' => 0,
        ]);

        $user->assignRole('customer');

        $token = $user->createToken($data['device_name'] ?? 'api-client', self::CUSTOMER_TOKEN_ABILITIES);

        return $this->created('Account created successfully.', [
            'token_type' => 'Bearer',
            'token' => $token->plainTextToken,
            'abilities' => self::CUSTOMER_TOKEN_ABILITIES,
            'user' => new CustomerResource($user),
        ]);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $data = $request->validated();
        $user = User::where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return $this->error(
                'The provided credentials do not match our records.',
                Response::HTTP_UNAUTHORIZED,
            );
        }

        if (! $user->isActive()) {
            return $this->error(
                'Your account has been deactivated.',
                Response::HTTP_FORBIDDEN,
            );
        }

        $token = $user->createToken($data['device_name'] ?? 'api-client', self::CUSTOMER_TOKEN_ABILITIES);

        return $this->ok('Signed in successfully.', [
            'token_type' => 'Bearer',
            'token' => $token->plainTextToken,
            'abilities' => self::CUSTOMER_TOKEN_ABILITIES,
            'user' => new CustomerResource($user),
        ]);
    }

    public function sendOtp(SendOtpRequest $request): JsonResponse
    {
        $result = $this->otpService->send($request->validated('email'));

        $payload = [
            'email' => $result['email'],
            'expires_in_minutes' => $result['expires_in_minutes'],
        ];

        if ($result['demo_otp_preview'] !== null) {
            $payload['demo_otp_preview'] = $result['demo_otp_preview'];
        }

        return $this->ok(
            "We emailed a 6-digit verification code to {$result['email']}.",
            $payload,
        );
    }

    public function verifyOtp(VerifyOtpRequest $request): JsonResponse
    {
        $data = $request->validated();
        $email = $data['email'];

        $verification = $this->otpService->verify($email, $data['code']);

        if (! $verification['valid']) {
            return $this->error(
                $verification['error'],
                Response::HTTP_UNPROCESSABLE_ENTITY,
                ['code' => [$verification['error']]],
            );
        }

        $user = User::where('email', $email)->first();
        $isNewUser = false;

        if (! $user) {
            $isNewUser = true;
            $namePart = ucwords(str_replace(['.', '_', '-'], ' ', strstr($email, '@', true) ?: 'LTJ Member'));

            $user = User::create([
                'name' => $namePart,
                'email' => $email,
                'password' => Str::random(32),
                'role' => 'customer',
                'status' => 'active',
                'membership_tier' => 'citizen',
                'points_balance' => 0,
                'anniversary_credit_balance' => 0,
                'email_verified_at' => now(),
            ]);

            $user->assignRole('customer');
        }

        if (! $user->isActive()) {
            return $this->error(
                'Your account has been deactivated.',
                Response::HTTP_FORBIDDEN,
            );
        }

        $token = $user->createToken($data['device_name'] ?? 'api-client', self::CUSTOMER_TOKEN_ABILITIES);

        return $this->ok('Signed in via verification code.', [
            'token_type' => 'Bearer',
            'token' => $token->plainTextToken,
            'abilities' => self::CUSTOMER_TOKEN_ABILITIES,
            'is_new_user' => $isNewUser,
            'user' => new CustomerResource($user),
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user();
        $token = $user->currentAccessToken();

        return $this->ok('Authenticated customer profile retrieved.', [
            'user' => new CustomerResource($user),
            'token_abilities' => $token?->abilities ?? [],
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return $this->ok('Signed out successfully.');
    }

    public function logoutAll(Request $request): JsonResponse
    {
        $deletedCount = $request->user()?->tokens()->delete() ?? 0;

        return $this->ok('Signed out from all devices.', [
            'revoked_tokens' => $deletedCount,
        ]);
    }

    public function tokens(Request $request): JsonResponse
    {
        $tokens = $request->user()->tokens()->latest('id')->get();

        return $this->ok(
            'Active tokens retrieved.',
            TokenResource::collection($tokens),
        );
    }

    public function revokeToken(Request $request, int $tokenId): JsonResponse
    {
        $token = $request->user()->tokens()->where('id', $tokenId)->first();

        if (! $token) {
            return $this->error('Token not found.', Response::HTTP_NOT_FOUND);
        }

        $token->delete();

        return $this->ok('Token revoked successfully.');
    }
}
