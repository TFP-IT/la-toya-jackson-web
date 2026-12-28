<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Modules\Commerce\Models\OrderItem;
use App\Modules\Commerce\Models\Product;
use App\Modules\Commerce\Models\ProductReview;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class ProductReviewController extends Controller
{
    public function store(Request $request, Product $product): RedirectResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'rating' => ['required', 'integer', 'min:1', 'max:5'],
            'title' => ['nullable', 'string', 'max:160'],
            'body' => ['required', 'string', 'min:4', 'max:1500'],
        ]);

        $verifiedPurchase = OrderItem::where('product_id', $product->id)
            ->whereHas('order', function ($query) use ($user): void {
                $query->where('user_id', $user->id)
                    ->where('payment_status', 'paid');
            })
            ->exists();

        ProductReview::updateOrCreate(
            [
                'product_id' => $product->id,
                'user_id' => $user->id,
            ],
            [
                'rating' => (int) $data['rating'],
                'title' => $data['title'] ?: null,
                'body' => trim($data['body']),
                'is_verified_purchase' => $verifiedPurchase,
            ]
        );

        return back()->with('success', 'Thank you — your review is now live.');
    }
}
