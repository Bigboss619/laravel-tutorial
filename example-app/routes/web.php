<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\TaskController;
use Illuminate\Support\Facades\Log;

Route::get('/', [TaskController::class, 'index'])->name('home');

// Adding a route for the learning page
Route::get('/learning', function (){
    return Inertia::render('welcome');
})->name('learning');

// Adding route parameters
Route::get('/tasks/{id}', function (string $id) {
    return Inertia::render('welcome', [
        'taskId' => $id,
    ]);
})->whereNumber('id')->name('task.show');

Route::get('/learning-laravel', function(){
    return Inertia::render('welcome');
})->name('learning');

Route::get('/learning/middleware', function(){
    return response('Middleware passed');
})->middleware('learning.mode');

// Form Submission route for creating a new task
Route::post('/tasks', [TaskController::class, 'store'])->name('tasks.store');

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

// Route::get('/tasks/{id}', function (int $id) {
//     // ...
// })->whereNumber('id');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
