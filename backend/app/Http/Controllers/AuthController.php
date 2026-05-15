<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
   public function register(Request $request)
    {
        $user = User::create([
            'name'=>$request->name,
            'email'=>$request->email,
            'password'=>Hash::make($request->password),
            'role'=>'user'
        ]);

        $token = auth()->login($user);
        return response()->json(compact('user','token'));
    }
    public function login(Request $request)
    {
        $credentials = $request->only('email','password');

        if(!$token = auth()->attempt($credentials)){
            return response()->json(['erreur' => 'non autorisé'],401);
        }
        return response()->json([
            'user'=> auth()->user(),
            'token'=>$token
        ]);
    }

    public function me()
    {
        return response()->json(auth()->user());
    }

    public function logout()
    {
        auth()->logout();
        return response()->json(['message'=>'logged out']);
    }


}

