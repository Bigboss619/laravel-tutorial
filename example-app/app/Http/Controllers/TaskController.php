<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTaskRequest;
use App\Models\Task;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use App\Events\TaskChanged;

class TaskController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        $tasks = $user->can('viewAny', Task::class)
            ? Task::with('user:id,name')->latest()->get()
            : $user->tasks()->latest()->get();

        // Add a "can" object to every task: what is this user allowed to do?
        $tasks = $tasks->map(fn (Task $task) => [
            ...$task->toArray(),
            'can' => [
                'update' => $user->can('update', $task),
                'delete' => $user->can('delete', $task),
            ],
        ]);

        return Inertia::render('welcome', [
            'tasks' => $tasks,
        ]);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreTaskRequest $request)
    {
        // StoreTaskRequest already validated everything before we got here
        $task = $request->user()->tasks()->create($request->validated());

        TaskChanged::dispatch($task->id, $task->user_id, 'created');

        return back()->with('success', 'Task created successfully');
    }

    /**
     * Display the specified resource.
     */
    public function show(Task $task)
    {
        Gate::authorize('view', $task);  // check if the user is authorized to view this task

        return response()->json($task);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(Task $task)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, Task $task)
    {
        Gate::authorize('update', $task);  // check if the user is authorized to update this task

        $validated = $request->validate([           // 2. Is the data valid?
            'status' => ['required', 'in:todo,progress,done'],
        ]);

        $task->update($validated);

        TaskChanged::dispatch($task->id, $task->user_id, 'updated');

        return back()->with('success', 'Task updated successfully');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Task $task)
    {
        Gate::authorize('delete', $task);  // check if the user is authorized to delete this task

        $task->delete();

        TaskChanged::dispatch($task->id, $task->user_id, 'deleted');
        return back()->with('success', 'Task deleted successfully');
    }
}
