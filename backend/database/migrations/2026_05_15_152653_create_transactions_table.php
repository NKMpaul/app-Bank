<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('compte_source_id')->constrained('compte_bancaires')->onDelete('cascade');
            $table->foreignId('compte_destination_id')->nullable()->constrained('compte_bancaires')->onDelete('cascade');
            $table->decimal('montant', 15, 2);
            $table->enum('type', ['depot', 'retrait', 'virement']);
            $table->string('description')->nullable();
            $table->string('reference')->unique();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
