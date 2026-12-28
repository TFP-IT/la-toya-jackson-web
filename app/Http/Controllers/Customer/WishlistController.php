<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Modules\Commerce\Models\Product;
use App\Modules\Commerce\Models\Wishlist;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class WishlistController extends Controller
{
    public function toggle(Request $request, Product $product): RedirectResponse|JsonResponse
    {
        $user = $request->user();

        $existing = Wishlist::where('user_id', $user->id)
            ->where('product_id', $product->id)
            ->first();

        if ($existing) {
            $existing->delete();
            $wishlisted = false;
            $message = "{$product->name} removed from wishlist.";
        } else {
            Wishlist::create([
                'user_id' => $user->id,
                'product_id' => $product->id,
            ]);
            $wishlisted = true;
            $message = "{$product->name} saved to your wishlist.";
        }

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json([
                'wishlisted' => $wishlisted,
                'count' => $user->wishlists()->count(),
                'message' => $message,
            ]);
        }

        return back()->with('success', $message);
    }
}
