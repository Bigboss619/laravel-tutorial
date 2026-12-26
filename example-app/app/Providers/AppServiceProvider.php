<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Gate::define('admin', function (User $user) {
            return $user->is_admin;
        });
        Gate::define('viewPulse', fn (User $user) => $user->is_admin);

        ResetPassword::toMailUsing(function (object $notifiable, string $token) {
            $url = url(route('password.reset', [
                'token' => $token,
                'email' => $notifiable->getEmailForPasswordReset(),
            ], false));

            return (new MailMessage)
                ->subject('Reset your task Board password')
                ->greeting("Hi {$notifiable->name},")
                ->line('We received a request to reset your password.')
                ->action('Choose a new password', $url)
                ->line('This link expires in 60 minutes.')
                ->line('If you did not ask for this, ignore this email. Your password will not change');
        });
    }
}
