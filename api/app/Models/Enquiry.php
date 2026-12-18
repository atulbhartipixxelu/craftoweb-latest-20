<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;

#[Fillable(['first', 'last', 'email', 'phone', 'services', 'budget', 'message', 'mailed'])]
class Enquiry extends Model
{
    public const UPDATED_AT = null;

    protected function casts(): array
    {
        return [
            'services' => 'array',
            'mailed' => 'boolean',
        ];
    }
}