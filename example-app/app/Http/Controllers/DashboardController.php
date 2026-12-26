<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __invoke(Request $request)
    {
        $user = $request->user();
        $isAdmin = $user->can('admin');

        // Base query: admins count ALL tasks, everyone else only their own
        $tasks = DB::table('tasks')
            ->when(! $isAdmin, fn ($query) => $query->where('tasks.user_id', $user->id));

        // 1. How many tasks in each status?  → ['todo' => 70, 'progress' => 65, 'done' => 67]
        $byStatus = (clone $tasks)
            ->select('status', DB::raw('count(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status');

        // 2. How many are overdue (not done, due date already passed)?
        $overdue = (clone $tasks)
            ->where('status', '!=', 'done')
            ->whereDate('due', '<', today())
            ->count();

        // 3. The 5 most overdue tasks, with the owner's name (a JOIN)
        $overdueList = (clone $tasks)
            ->join('users', 'users.id', '=', 'tasks.user_id')
            ->where('tasks.status', '!=', 'done')
            ->whereDate('tasks.due', '<', today())
            ->orderBy('tasks.due')
            ->limit(5)
            ->get(['tasks.id', 'tasks.title', 'tasks.due', 'users.name as owner']);

        // 4. Admins only: the 5 users with the most tasks
        $topUsers = $isAdmin
            ? DB::table('users')
                ->leftJoin('tasks', 'users.id', '=', 'tasks.user_id')
                ->select('users.name', DB::raw('count(tasks.id) as total'))
                ->groupBy('users.id', 'users.name')
                ->orderByDesc('total')
                ->limit(5)
                ->get()
            : [];

        return Inertia::render('dashboard', [
            'stats' => [
                'todo' => (int) ($byStatus['todo'] ?? 0),
                'progress' => (int) ($byStatus['progress'] ?? 0),
                'done' => (int) ($byStatus['done'] ?? 0),
                'overdue' => $overdue,
            ],
            'overdueList' => $overdueList,
            'topUsers' => $topUsers,
        ]);
    }
}
