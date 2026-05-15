<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CompteBancaire extends Model
{
    protected $fillable = ['user_id','titulaire','numero_compte','solde','type_compte'];

     protected function casts(): array
    {
        return [
            'solde' => 'decimal:2'
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function transactions()
    {
        return $this->hasMany(Transaction::class, 'compte_source_id');
    }
}

