<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TaskFeedController extends Controller
{
    public function __invoke(Request $request)
    {
        $user = $request->user();

        // Same rule as the task board: admins see all, users see their own
        $query = $user->can('viewAny', Task::class)
            ? Task::with('user:id,name')
            : $user->tasks();

        $tasks = $query
            ->orderByDesc('created_at')
            ->orderByDesc('id')          // ← tie-breaker (very important, see below)
            ->cursorPaginate(10);

        return Inertia::render('feed', [
            'tasks' => $tasks,
        ]);
    }
}
