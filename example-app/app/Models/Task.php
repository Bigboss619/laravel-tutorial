<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

// Allow Database Creation
class Task extends Model
{
    protected $fillable = [
        'title',
        'description',
        'status',
        'priority',
        'due',
    ];
    public function user()
{
    return $this->belongsTo(User::class);  // a task BELONGS TO one user
}
}
