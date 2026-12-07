<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model as EloquentModel;

/** Base model for ORLUNE entities. */
abstract class Model extends EloquentModel
{
    /** Timestamps are timestamptz; keep ISO-8601 with offset in JSON. */
    protected $dateFormat = 'Y-m-d H:i:sP';
}
