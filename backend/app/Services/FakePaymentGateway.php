<?php

namespace App\Services;

use Illuminate\Validation\ValidationException;

// Simulated payment. No real money. It works like a payment provider's test mode.
class FakePaymentGateway
{
    public const SUCCESS_CARD = '4242424242424242';
    public const DECLINED_CARD = '4000000000000002';

    public function charge(string $cardNumber, float $amount): void
    {
        $digits = preg_replace('/\D/', '', $cardNumber);

        if ($digits === self::DECLINED_CARD) {
            throw ValidationException::withMessages([
                'card_number' => ['Your card was declined.'],
            ]);
        }

        if ($digits !== self::SUCCESS_CARD) {
            throw ValidationException::withMessages([
                'card_number' => ['This is a test shop. Use the test card 4242 4242 4242 4242.'],
            ]);
        }
    }
}