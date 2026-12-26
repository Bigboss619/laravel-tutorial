<?php

use App\Http\Controllers\Api\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\TaskController;
// Public: anyone can try to log in (max 5 tries per minute, the same idea as your login page)
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:5,1');

// Protected: needs a valid token
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', fn (Request $request) => $request->user());
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::apiResource('tasks', TaskController::class)->names('api.tasks');
});