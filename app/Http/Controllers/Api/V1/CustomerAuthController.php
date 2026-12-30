<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Auth\LoginRequest;
use App\Http\Requests\Api\V1\Auth\RegisterRequest;
use App\Http\Requests\Api\V1\Auth\SendOtpRequest;
use App\Http\Requests\Api\V1\Auth\VerifyOtpRequest;
use App\Http\Resources\Api\V1\CustomerResource;
use App\Models\User;
use App\Services\Auth\CustomerOtpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

class CustomerAuthController extends Controller
{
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
            'email' => strtolower(trim($data['email'])),
            'country' => $data['country'] ?? null,
            'password' => Hash::make($data['password']),
            'role' => 'customer',
            'status' => 'active',
            'membership_tier' => 'citizen',
            'points_balance' => 0,
            'anniversary_credit_balance' => 0,
        ]);

        $user->assignRole('customer');

        $deviceName = $data['device_name'] ?? 'api-client';
        $token = $user->createToken($deviceName, self::CUSTOMER_TOKEN_ABILITIES);

        return response()->json([
            'success' => true,
            'message' => 'Account created successfully.',
            'data' => [
                'token_type' => 'Bearer',
                'token' => $token->plainTextToken,
                'abilities' => self::CUSTOMER_TOKEN_ABILITIES,
                'user' => new CustomerResource($user),
            ],
        ], Response::HTTP_CREATED);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $data = $request->validated();
        $email = strtolower(trim($data['email']));

        $user = User::where('email', $email)->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'The provided credentials do not match our records.',
            ], Response::HTTP_UNAUTHORIZED);
        }

        if (! $user->isActive()) {
            return response()->json([
                'success' => false,
                'message' => 'Your account has been deactivated.',
            ], Response::HTTP_FORBIDDEN);
        }

        $deviceName = $data['device_name'] ?? 'api-client';
        $token = $user->createToken($deviceName, self::CUSTOMER_TOKEN_ABILITIES);

        return response()->json([
            'success' => true,
            'message' => 'Signed in successfully.',
            'data' => [
                'token_type' => 'Bearer',
                'token' => $token->plainTextToken,
                'abilities' => self::CUSTOMER_TOKEN_ABILITIES,
                'user' => new CustomerResource($user),
            ],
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

        return response()->json([
            'success' => true,
            'message' => "We emailed a 6-digit verification code to {$result['email']}.",
            'data' => $payload,
        ]);
    }

    public function verifyOtp(VerifyOtpRequest $request): JsonResponse
    {
        $data = $request->validated();
        $email = strtolower(trim($data['email']));

        $verification = $this->otpService->verify($email, $data['code']);

        if (! $verification['valid']) {
            return response()->json([
                'success' => false,
                'message' => $verification['error'],
                'errors' => [
                    'code' => [$verification['error']],
                ],
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        $user = User::where('email', $email)->first();
        $isNewUser = false;

        if (! $user) {
            $isNewUser = true;
            $namePart = ucwords(str_replace(['.', '_', '-'], ' ', strstr($email, '@', true) ?: 'LTJ Member'));

            $user = User::create([
                'name' => $namePart,
                'email' => $email,
                'password' => Hash::make(Str::random(32)),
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
            return response()->json([
                'success' => false,
                'message' => 'Your account has been deactivated.',
            ], Response::HTTP_FORBIDDEN);
        }

        $deviceName = $data['device_name'] ?? 'api-client';
        $token = $user->createToken($deviceName, self::CUSTOMER_TOKEN_ABILITIES);

        return response()->json([
            'success' => true,
            'message' => 'Signed in via verification code.',
            'data' => [
                'token_type' => 'Bearer',
                'token' => $token->plainTextToken,
                'abilities' => self::CUSTOMER_TOKEN_ABILITIES,
                'is_new_user' => $isNewUser,
                'user' => new CustomerResource($user),
            ],
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $request->user();
        $token = $user->currentAccessToken();

        return response()->json([
            'success' => true,
            'message' => 'Authenticated customer profile retrieved.',
            'data' => [
                'user' => new CustomerResource($user),
                'token_abilities' => $token?->abilities ?? [],
            ],
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return response()->json([
            'success' => true,
            'message' => 'Signed out successfully.',
        ]);
    }

    public function logoutAll(Request $request): JsonResponse
    {
        $deletedCount = $request->user()?->tokens()->delete() ?? 0;

        return response()->json([
            'success' => true,
            'message' => 'Signed out from all devices.',
            'data' => [
                'revoked_tokens' => $deletedCount,
            ],
        ]);
    }

    public function tokens(Request $request): JsonResponse
    {
        $currentTokenId = $request->user()?->currentAccessToken()?->id;

        $tokens = $request->user()
            ->tokens()
            ->latest('id')
            ->get()
            ->map(fn ($token): array => [
                'id' => $token->id,
                'name' => $token->name,
                'abilities' => $token->abilities ?? [],
                'is_current' => $token->id === $currentTokenId,
                'last_used_at' => $token->last_used_at?->toIso8601String(),
                'created_at' => $token->created_at?->toIso8601String(),
            ]);

        return response()->json([
            'success' => true,
            'message' => 'Active tokens retrieved.',
            'data' => $tokens,
        ]);
    }

    public function revokeToken(Request $request, int $tokenId): JsonResponse
    {
        $token = $request->user()->tokens()->where('id', $tokenId)->first();

        if (! $token) {
            return response()->json([
                'success' => false,
                'message' => 'Token not found.',
            ], Response::HTTP_NOT_FOUND);
        }

        $token->delete();

        return response()->json([
            'success' => true,
            'message' => 'Token revoked successfully.',
        ]);
    }
}
