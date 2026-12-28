<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class OtpCodeNotification extends Notification
{
    use Queueable;

    public function __construct(
        public string $code,
        public int $expiresMinutes = 10,
    ) {}

    /**
     * @return list<string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Your La Toya FAST Sign-In Code')
            ->greeting('Sign In and Shine')
            ->line('Use this one-time 6-digit code to access The Fashion Democracy:')
            ->line("**{$this->code}**")
            ->line("This code expires in {$this->expiresMinutes} minutes. Never share it with anyone.")
            ->salutation('La Toya Jackson · Maison FAST');
    }
}
