<?php

use App\Http\Controllers\AdminTaskController;
use App\Http\Controllers\Auth\GitHubController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\TaskFeedController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Illuminate\Foundation\Http\Middleware\HandlePrecognitiveRequests;

// Route::get('/', [TaskController::class, 'index'])->name('home');

// Adding a route for the learning page

// Creat session
Route::get('/learning/session', function (Request $request) {
    $request->session()->put('student_name', 'John Doe');

    return response('Session value stored');
})->name('learning');

// View what was stored
Route::get('/learning/session/read', function (Request $request) {
    return response($request->session()->get('student_name', 'No session value'));
});

// Delete the session
Route::get('/learning/session/forget', function (Request $request) {
    $request->session()->forget('student_name');

    return response('Session value forgotten');
});

// Adding route parameters
// Route::get('/tasks/{id}', function (string $id) {
//     return Inertia::render('welcome', [
//         'taskId' => $id,
//     ]);
// })->whereNumber('id')->name('task.show');

Route::get('/learning-laravel', function () {
    return Inertia::render('welcome');
})->name('learning');

Route::get('/learning/middleware', function () {
    return response('Middleware passed');
})->middleware('learning.mode');

// Form Submission route for creating a new task
// Route::post('/tasks', [TaskController::class, 'store'])->name('tasks.store');

// Error handling route for learning purposes
Route::get('/learning/error', function () {
    Log::info('Learning error route was opened');

    try {
        throw new Exception('This is a deliberate logged exception');
    } catch (Exception $exception) {
        Log::error('Task board learning error', [
            'message' => $exception->getMessage(),
            'url' => request()->fullUrl(),
        ]);

        return response('A friendly error occurred', 500);
    }
});
// Fall back route for handling undefined routes
Route::fallback(function () {
    return Inertia::render('welcome');
});

Route::middleware('guest')->group(function () {
    Route::get('/auth/github', [GitHubController::class, 'redirect'])->name('github.redirect');
    Route::get('/auth/github/callback', [GitHubController::class, 'callback'])->name('github.callback');
});

// Route::get('/tasks/{id}', function (int $id) {
//     // ...
// })->whereNumber('id');

// Protecting routes with authentication middleware
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('/', [TaskController::class, 'index'])->name('home');

    Route::get('/admin', AdminTaskController::class)->can('admin')->name('admin');

    // Route::post('/tasks', [TaskController::class, 'store'])->name('tasks.store');

    Route::post('/tasks', [TaskController::class, 'store'])
    ->middleware(HandlePrecognitiveRequests::class)
    ->name('tasks.store');

    Route::get('/tasks/{task}', [TaskController::class, 'show'])->name('tasks.show');

    Route::patch('/tasks/{task}', [TaskController::class, 'update'])->name('tasks.update');

    Route::delete('/tasks/{task}', [TaskController::class, 'destroy'])->name('tasks.destroy');

    Route::get('/dashboard', DashboardController::class)->name('dashboard');

    Route::get('/feed', TaskFeedController::class)->name('feed');

    Route::get('/learning/secret', function (Request $request) {
        $user = $request->user();

        // ⚠️ Pulse demo routes: delete after this lesson
        Route::get('/learning/pulse/slow', function () {
            sleep(2);                                   // slow request (Pulse threshold: 1 second)

            return 'That took 2 seconds';
        });

        Route::get('/learning/pulse/query', function () {
            DB::select('SELECT SLEEP(1.5)');            // slow query (threshold: 1 second)

            return 'Slow query done';
        });

        Route::get('/learning/pulse/boom', function () {
            throw new RuntimeException('Pulse test exception');   // an exception
        });

        return response("Hello {$user->name}! Your user ID is {$user->id}.");
    })->name('learning.secret');
});

// Flast data
Route::get('/learning/flash', function () {
    return redirect('/learning/flash/read')
        ->with('message', 'Welcome to Laravel Sessions');
});

Route::get('/learning/flash-error', fn () => redirect('/login')->with('error', 'This is a test error'));

Route::get('/learning/flash/read', function (Request $request) {
    return response(
        $request->session()->get('message', 'No flash message')
    );
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
