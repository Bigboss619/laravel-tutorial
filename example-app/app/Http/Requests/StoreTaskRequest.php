<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTaskRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;   // the route's 'auth' middleware already checks login
    }

    public function rules(): array
    {
        return [
            'title' => [
                'required', 'string', 'min:3', 'max:255',
                // Needs the DATABASE: the browser could never check this alone
                Rule::unique('tasks')->where('user_id', $this->user()->id),
            ],
            'description' => ['required', 'string', 'max:5000'],
            'status' => ['required', 'in:todo,progress,done'],
            'priority' => ['required', 'in:Low,Medium,High'],
            'due' => ['required', 'date', 'after_or_equal:today'],
        ];
    }

    public function messages(): array
    {
        return [
            'title.unique' => 'You already have a task with this title.',
            'due.after_or_equal' => 'The due date cannot be in the past.',
        ];
    }
}