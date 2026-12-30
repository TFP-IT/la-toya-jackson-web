<?php

namespace App\Http\Resources\Api\V1;

use App\Models\User;
use App\Support\LoyaltyTierResolver;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin User
 */
class CustomerResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $loyalty = LoyaltyTierResolver::resolveForUser($this->resource);

        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'phone' => $this->phone,
            'country' => $this->country,
            'status' => $this->status ?? 'active',
            'membership_tier' => $this->membership_tier,
            'points_balance' => (int) $this->points_balance,
            'anniversary_credit_balance' => (float) $this->anniversary_credit_balance,
            'roles' => $this->getRoleNames()->values()->all(),
            'permissions' => $this->getAllPermissions()->pluck('name')->values()->all(),
            'loyalty' => [
                'current_tier' => $loyalty['current'],
                'next_tier' => $loyalty['next'],
                'points_to_next' => $loyalty['points_to_next'],
                'progress_pct' => $loyalty['progress_pct'],
                'free_delivery' => $loyalty['free_delivery'],
            ],
            'email_verified_at' => $this->email_verified_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
