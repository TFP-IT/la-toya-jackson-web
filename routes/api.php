<?php

use App\Http\Controllers\Api\V1\CustomerAuthController;
use App\Http\Controllers\Api\V1\CustomerProfileController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->name('api.v1.')->group(function (): void {
    // Public customer authentication endpoints
    Route::prefix('auth')->name('auth.')->group(function (): void {
        Route::post('register', [CustomerAuthController::class, 'register'])
            ->middleware('throttle:10,1')
            ->name('register');

        Route::post('login', [CustomerAuthController::class, 'login'])
            ->middleware('throttle:10,1')
            ->name('login');

        Route::post('otp/send', [CustomerAuthController::class, 'sendOtp'])
            ->middleware('throttle:6,1')
            ->name('otp.send');

        Route::post('otp/verify', [CustomerAuthController::class, 'verifyOtp'])
            ->middleware('throttle:10,1')
            ->name('otp.verify');
    });

    // Protected customer authentication & profile endpoints
    Route::middleware(['auth:sanctum', 'active.api'])->group(function (): void {
        Route::prefix('auth')->name('auth.')->group(function (): void {
            Route::get('me', [CustomerAuthController::class, 'me'])->name('me');
            Route::post('logout', [CustomerAuthController::class, 'logout'])->name('logout');
            Route::post('logout-all', [CustomerAuthController::class, 'logoutAll'])->name('logout-all');
            Route::get('tokens', [CustomerAuthController::class, 'tokens'])->name('tokens.index');
            Route::delete('tokens/{tokenId}', [CustomerAuthController::class, 'revokeToken'])
                ->whereNumber('tokenId')
                ->name('tokens.destroy');
        });

        Route::prefix('profile')->name('profile.')->group(function (): void {
            Route::get('/', [CustomerProfileController::class, 'show'])
                ->middleware('ability:customer:read')
                ->name('show');

            Route::put('/', [CustomerProfileController::class, 'update'])
                ->middleware('ability:customer:write')
                ->name('update');
        });
    });
});
