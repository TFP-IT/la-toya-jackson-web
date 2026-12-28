<?php

namespace App\Support;

use App\Models\User;

class LoyaltyTierResolver
{
    /**
     * Experience tier definitions aligned with LTJ loyalty milestones.
     *
     * @return list<array{key: string, level: int, name: string, min_points: int, perk: string, free_delivery: bool}>
     */
    public static function tiers(): array
    {
        return [
            [
                'key' => 'front_row',
                'level' => 1,
                'name' => 'Front Row',
                'min_points' => 0,
                'perk' => 'A new daily reward on the home screen',
                'free_delivery' => false,
            ],
            [
                'key' => 'backstage',
                'level' => 2,
                'name' => 'Backstage',
                'min_points' => 500,
                'perk' => 'First look at new collections',
                'free_delivery' => false,
            ],
            [
                'key' => 'all_access',
                'level' => 3,
                'name' => 'All Access',
                'min_points' => 1500,
                'perk' => 'Free delivery on every order',
                'free_delivery' => true,
            ],
            [
                'key' => 'icon',
                'level' => 4,
                'name' => 'Icon',
                'min_points' => 4000,
                'perk' => 'Early seats for auctions and live shows',
                'free_delivery' => true,
            ],
        ];
    }

    /**
     * @return array{
     *   current: array{key: string, level: int, name: string, min_points: int, perk: string, free_delivery: bool},
     *   next: ?array{key: string, level: int, name: string, min_points: int, perk: string, free_delivery: bool},
     *   points: int,
     *   points_to_next: int,
     *   progress_pct: float,
     *   free_delivery: bool,
     *   roadmap: list<array<string, mixed>>
     * }
     */
    public static function resolveForUser(?User $user): array
    {
        $tiers = self::tiers();
        $points = max(0, (int) ($user?->points_balance ?? 0));

        $pointsIndex = 0;
        foreach ($tiers as $idx => $tier) {
            if ($points >= $tier['min_points']) {
                $pointsIndex = $idx;
            }
        }

        $legacyMap = [
            'citizen' => 0,
            'creator' => 0,
            'silver' => 1,
            'gold' => 2,
            'platinum' => 2,
            'legacy' => 3,
        ];
        $legacyIndex = $legacyMap[$user?->membership_tier ?? 'citizen'] ?? 0;
        $currentIndex = max($pointsIndex, $legacyIndex);

        $current = $tiers[$currentIndex];
        $next = $tiers[$currentIndex + 1] ?? null;

        if ($next !== null) {
            $floor = $current['min_points'];
            $span = max(1, $next['min_points'] - $floor);
            $pointsToNext = max(0, $next['min_points'] - $points);
            $progressPct = round(min(100.0, max(6.0, (($points - $floor) / $span) * 100)), 1);
        } else {
            $pointsToNext = 0;
            $progressPct = 100.0;
        }

        $roadmap = array_map(
            fn (array $tier, int $idx): array => [
                ...$tier,
                'is_current' => $idx === $currentIndex,
                'unlocked' => $idx <= $currentIndex,
            ],
            $tiers,
            array_keys($tiers)
        );

        return [
            'current' => $current,
            'next' => $next,
            'points' => $points,
            'points_to_next' => $pointsToNext,
            'progress_pct' => $progressPct,
            'free_delivery' => $current['free_delivery'],
            'roadmap' => $roadmap,
        ];
    }

    public static function hasFreeDelivery(?User $user): bool
    {
        return self::resolveForUser($user)['free_delivery'];
    }

    /**
     * Map an Order fulfillment_status to the 4-step milestone pipeline.
     *
     * @return array{step: int, label: string, next_label: ?string, is_cancelled: bool, steps: list<string>}
     */
    public static function orderStage(string $status): array
    {
        $steps = ['Placed', 'Preparing', 'On the way', 'Delivered'];
        $normalized = strtolower(trim($status));

        if ($normalized === 'cancelled') {
            return [
                'step' => 0,
                'label' => 'Cancelled',
                'next_label' => null,
                'is_cancelled' => true,
                'steps' => $steps,
            ];
        }

        $step = match ($normalized) {
            'pending' => 1,
            'processing', 'escrow_hold', 'preparing' => 2,
            'shipped', 'in_transit', 'on_the_way' => 3,
            'delivered', 'completed' => 4,
            default => 1,
        };

        return [
            'step' => $step,
            'label' => $steps[$step - 1],
            'next_label' => $steps[$step] ?? null,
            'is_cancelled' => false,
            'steps' => $steps,
        ];
    }
}
