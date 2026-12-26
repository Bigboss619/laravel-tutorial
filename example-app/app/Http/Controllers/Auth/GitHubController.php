<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Laravel\Socialite\Facades\Socialite;

class GitHubController extends Controller
{
    // Step 1: send the user to GitHub
    public function redirect()
    {
        return Socialite::driver('github')->redirect();
    }

    // Step 2: GitHub sends them back here
    public function callback(Request $request)
    {
        try {
            $githubUser = Socialite::driver('github')->user();
        } catch (\Throwable $e) {
            // The user clicked "Cancel", the code was invalid, the state didn't match...
            return to_route('login')->with('error', 'GitHub login failed. Please try again.');
        }

        if (! $githubUser->getEmail()) {
            return to_route('login')->with('error', 'Your GitHub account has no email we can use.');
        }

        // 1. Already linked to GitHub?   2. An existing account with the same email?
        $user = User::where('github_id', $githubUser->getId())->first()
            ?? User::where('email', $githubUser->getEmail())->first();

        if ($user) {
            $user->update([
                'github_id' => $githubUser->getId(),
                'avatar' => $githubUser->getAvatar(),
            ]);
        } else {
            // 3. Brand new user
            $user = User::create([
                'name' => $githubUser->getName() ?? $githubUser->getNickname(),
                'email' => $githubUser->getEmail(),
                'github_id' => $githubUser->getId(),
                'avatar' => $githubUser->getAvatar(),
            ]);
        }

        // GitHub has already verified this email, so skip the verification email
        if (! $user->hasVerifiedEmail()) {
            $user->markEmailAsVerified();
        }

        Auth::login($user, remember: true);
        $request->session()->regenerate();   // the same session-fixation protection as your login page

        return redirect()->intended(route('dashboard'))->with('success', 'Logged in with GitHub.');
    }
}