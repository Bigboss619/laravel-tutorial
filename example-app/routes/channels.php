<?php

use App\Models\User;
use Illuminate\Support\Facades\Broadcast;

// Only the owner may listen to their own task channel
Broadcast::channel('tasks.{userId}', function (User $user, $userId) {
    return (int) $user->id === (int) $userId;
});

// Only admins may listen to the channel for all tasks
Broadcast::channel('admin.tasks', function (User $user) {
    return $user->is_admin;
});

// Prsence channel: everyone logged in may join, and others see this info about them
Broadcast::channel('board', function (User $user) {
    return [
        'id' => $user->id,
        'name' => $user->name,
        'avatar' => $user->avatar,
    ];
});
