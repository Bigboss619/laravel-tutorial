<?php

use Illuminate\Support\Facades\Broadcast;
use App\Models\User;


// Only the owner may listen to their own task channel
Broadcast::channel('tasks.{userId}', function (User $user, $userId) {
    return (int) $user->id === (int) $userId;
});

// Only admins may listen to the channel for all tasks
Broadcast::channel('admin.tasks', function (User $user) {
    return $user->is_admin;
});