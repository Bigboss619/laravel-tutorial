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
        ]);

        $tasks = Task::with('user:id,name')
            ->when($request->status, fn ($query, $status) => $query->where('status', $status))
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('admin/tasks', [
            'tasks' => $tasks,
            'filters' => $request->only('status'),
        ]);
    }
}