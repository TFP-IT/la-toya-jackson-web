<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Api\V1\Concerns\ApiResponses;
use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Profile\UpdateProfileRequest;
use App\Http\Resources\Api\V1\CustomerResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerProfileController extends Controller
{
    use ApiResponses;

    public function show(Request $request): JsonResponse
    {
        return $this->ok(
            'Customer profile retrieved.',
            new CustomerResource($request->user()),
        );
    }

    public function update(UpdateProfileRequest $request): JsonResponse
    {
        $user = $request->user();
        $user->update($request->validated());

        return $this->ok(
            'Customer profile updated successfully.',
            new CustomerResource($user->fresh()),
        );
    }
}
