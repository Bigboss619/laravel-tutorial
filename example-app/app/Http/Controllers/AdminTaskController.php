<?php

namespace App\Http\Controllers;

use App\Models\Task;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminTaskController extends Controller
{
    public function __invoke(Request $request)
    {
        $request->validate([
            'status' => ['nullable', 'in:todo,progress,done'],
            // Search term for task title or description
            'search' => ['nullable', 'string', 'max:100'],
        ]);

        $tasks = Task::with('user:id,name')
            ->when($request->status, fn ($query, $status) => $query->where('status', $status))
            // search term for task title or description
            ->when($request->search, fn ($query, $search) => $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhereHas('user', fn ($u) => $u->where('name', 'like', "%{$search}%"));
            }))
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/tasks', [
            'tasks' => $tasks,
            'filters' => $request->only('status', 'search'),
        ]);
    }
}
