<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CompteBancaireController;
use App\Http\Controllers\UserController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum'])->get('/user', function (Request $request) {
    return $request->user();
});
Route::post('/register',[AuthController::class,'register']);
Route::post('/login',[AuthController::class,'login']);

Route::middleware('auth:api')->group(function () {
    Route::apiResource('comptes', CompteBancaireController::class);
    
    // Routes pour les opérations bancaires
    Route::post('/comptes/{id}/depot', [CompteBancaireController::class, 'deposit']);
    Route::post('/comptes/{id}/retrait', [CompteBancaireController::class, 'withdraw']);
    Route::post('/comptes/virement', [CompteBancaireController::class, 'transfer']);
    Route::get('/comptes/{id}/historique', [CompteBancaireController::class, 'history']);
    
    Route::post('/logout',[AuthController::class,'logout']);
    Route::get('/me',[AuthController::class,'me']);

    Route::middleware('role:admin')->group(function (){
        Route::apiResource('users', UserController::class);
        Route::get('/admin', function(){
            return response()->json(['message'=>'Bienvenue dans votre espaces compte']);
        });
    });
});
