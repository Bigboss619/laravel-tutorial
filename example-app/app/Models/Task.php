<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

// Allow Database Creation
class Task extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'status',
        'priority',
        'secret_note',
        'due',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);  // a task BELONGS TO one user
    }

    protected function casts(): array
    {
        return [
            'secret_note' => 'encrypted',
        ];
    }
}
