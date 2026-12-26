<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TaskResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'status' => $this->status,
            'priority' => $this->priority,
            'due' => $this->due,
            'created_at' => $this->created_at?->toIso8601String(),

            // Only included if we loaded the relationship with ->load('user')
            'owner' => $this->whenLoaded('user', fn () => $this->user->name),
        ];
        // secret_note and user_id are NOT listed, so they are never sent ✅
    }
}
