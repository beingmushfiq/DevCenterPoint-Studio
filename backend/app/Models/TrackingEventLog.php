<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TrackingEventLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'provider',
        'event_name',
        'event_id',
        'status',
        'http_status',
        'is_test',
        'payload_summary',
        'response_body',
        'error_message',
    ];

    protected $casts = [
        'http_status' => 'integer',
        'is_test' => 'boolean',
        'payload_summary' => 'array',
    ];
}
