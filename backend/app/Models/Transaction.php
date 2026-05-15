<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Transaction extends Model
{
    protected $fillable = [
        'compte_source_id',
        'compte_destination_id',
        'montant',
        'type',
        'description',
        'reference'
    ];

    protected function casts(): array
    {
        return [
            'montant' => 'decimal:2'
        ];
    }

    public function compteSource()
    {
        return $this->belongsTo(CompteBancaire::class, 'compte_source_id');
    }

    public function compteDestination()
    {
        return $this->belongsTo(CompteBancaire::class, 'compte_destination_id');
    }
}
