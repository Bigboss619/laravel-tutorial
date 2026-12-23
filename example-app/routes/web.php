<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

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

// Form Submission route for creating a new task
Route::post('/tasks', function(){
    return back()->with('success', 'Task created successfully');
})->name('task.store');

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
