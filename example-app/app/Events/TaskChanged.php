<?php

namespace App\Events;

use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class TaskChanged implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public int $taskId,
        public int $userId,
        public string $action,     // 'created', 'updated' or 'deleted'
    ) {}

    // WHO hears it: the task's owner, and all admins
    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('tasks.'.$this->userId),
            new PrivateChannel('admin.tasks'),
        ];
    }
}