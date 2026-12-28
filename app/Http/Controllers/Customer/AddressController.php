<?php

namespace App\Http\Controllers\Customer;

use App\Http\Controllers\Controller;
use App\Modules\IdentityCRM\Models\UserAddress;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AddressController extends Controller
{
    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'label' => ['required', 'string', 'max:40'],
            'recipient_name' => ['required', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'max:40'],
            'address_line_1' => ['required', 'string', 'max:255'],
            'address_line_2' => ['nullable', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:120'],
            'postal_code' => ['nullable', 'string', 'max:32'],
            'country' => ['required', 'string', 'max:100'],
            'is_default' => ['nullable', 'boolean'],
        ]);

        DB::transaction(function () use ($user, $data): void {
            $makeDefault = (bool) ($data['is_default'] ?? false) || ! $user->addresses()->exists();

            if ($makeDefault) {
                $user->addresses()->update(['is_default' => false]);
            }

            UserAddress::create([
                'user_id' => $user->id,
                'label' => strtoupper(trim($data['label'])),
                'recipient_name' => trim($data['recipient_name']),
                'phone' => $data['phone'] ?? null,
                'address_line_1' => trim($data['address_line_1']),
                'address_line_2' => $data['address_line_2'] ?? null,
                'city' => trim($data['city']),
                'postal_code' => $data['postal_code'] ?? null,
                'country' => trim($data['country']),
                'is_default' => $makeDefault,
            ]);
        });

        return back()->with('success', 'Delivery address saved.');
    }

    public function setDefault(Request $request, UserAddress $address): RedirectResponse
    {
        abort_unless($address->user_id === $request->user()->id, 403);

        DB::transaction(function () use ($request, $address): void {
            $request->user()->addresses()->update(['is_default' => false]);
            $address->update(['is_default' => true]);
        });

        return back()->with('success', "{$address->label} set as default delivery address.");
    }

    public function destroy(Request $request, UserAddress $address): RedirectResponse
    {
        abort_unless($address->user_id === $request->user()->id, 403);

        DB::transaction(function () use ($request, $address): void {
            $wasDefault = $address->is_default;
            $address->delete();

            if ($wasDefault) {
                $replacement = $request->user()->addresses()->latest()->first();
                if ($replacement) {
                    $replacement->update(['is_default' => true]);
                }
            }
        });

        return back()->with('success', 'Delivery address deleted.');
    }
}
