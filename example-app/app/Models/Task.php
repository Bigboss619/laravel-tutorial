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
}
