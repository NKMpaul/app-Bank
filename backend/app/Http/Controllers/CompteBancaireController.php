<?php

namespace App\Http\Controllers;

use App\Models\CompteBancaire;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CompteBancaireController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $comptes = CompteBancaire::where('user_id',auth()->id())
        ->orderBy('created_at','desc')
        ->get();
        return response()->json($comptes);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate(([
            'type_compte'=> 'required|in:courant,epargne'
        ]));

        $compte = CompteBancaire::create([
            'user_id'=> auth()->id(),
            'titulaire'=> $request->input('titulaire'),
            'numero_compte'=> $request->input('numero_compte'),
            'type_compte'=> $request->type_compte,
            'solde'=> 0.00
        ]); 
        return response()->json($compte,201);   
    }


    /**
     * Display the specified resource.
     */
    public function show(string $id)
    { 
        $compte = CompteBancaire::where('id',$id)
            ->where('user_id',auth()->id())
            ->firstOrFail();
        
        return response()->json([
            'compte' => $compte,
            'solde' => $compte->solde
        ]);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $compte = CompteBancaire::where('id',$id)->where('user_id',auth()->id())
        ->firstOrFail();
        $compte->update($request->only(['titulaire', 'numero_compte', 'type_compte']));
        return response()->json($compte);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $compte = CompteBancaire::where('id',$id)->where('user_id',auth()->id())
        ->firstOrFail();
        $compte->delete();
        return response()->json(null, 204);
    }

    /**
     * Effectuer un dépôt sur le compte
     */
    public function deposit(Request $request, string $id)
    {
        $request->validate([
            'montant' => 'required|numeric|min:0.01',
            'description' => 'nullable|string'
        ]);

        $compte = CompteBancaire::where('id',$id)
            ->where('user_id',auth()->id())
            ->firstOrFail();

        $montant = $request->montant;
        $compte->solde += $montant;
        $compte->save();

        $reference = 'DEP-' . Str::random(10);
        
        Transaction::create([
            'compte_source_id' => $compte->id,
            'compte_destination_id' => null,
            'montant' => $montant,
            'type' => 'depot',
            'description' => $request->description ?? 'Dépôt effectué',
            'reference' => $reference
        ]);

        return response()->json([
            'message' => 'Dépôt effectué avec succès',
            'compte' => $compte,
            'reference' => $reference
        ], 200);
    }

    /**
     * Effectuer un retrait du compte
     */
    public function withdraw(Request $request, string $id)
    {
        $request->validate([
            'montant' => 'required|numeric|min:0.01',
            'description' => 'nullable|string'
        ]);

        $compte = CompteBancaire::where('id',$id)
            ->where('user_id',auth()->id())
            ->firstOrFail();

        $montant = $request->montant;

        if ($compte->solde < $montant) {
            return response()->json([
                'message' => 'Solde insuffisant',
                'solde_disponible' => $compte->solde,
                'montant_demande' => $montant
            ], 400);
        }

        $compte->solde -= $montant;
        $compte->save();

        $reference = 'RET-' . Str::random(10);
        
        Transaction::create([
            'compte_source_id' => $compte->id,
            'compte_destination_id' => null,
            'montant' => $montant,
            'type' => 'retrait',
            'description' => $request->description ?? 'Retrait effectué',
            'reference' => $reference
        ]);

        return response()->json([
            'message' => 'Retrait effectué avec succès',
            'compte' => $compte,
            'reference' => $reference
        ], 200);
    }

    /**
     * Effectuer un virement entre comptes
     */
    public function transfer(Request $request)
    {
        $request->validate([
            'compte_source_id' => 'required|integer|exists:compte_bancaires,id',
            'compte_destination_id' => 'required|integer|exists:compte_bancaires,id|different:compte_source_id',
            'montant' => 'required|numeric|min:0.01',
            'description' => 'nullable|string'
        ]);

        // Vérifier que le compte source appartient à l'utilisateur
        $compteSource = CompteBancaire::where('id', $request->compte_source_id)
            ->where('user_id', auth()->id())
            ->firstOrFail();

        $compteDestination = CompteBancaire::findOrFail($request->compte_destination_id);

        $montant = $request->montant;

        if ($compteSource->solde < $montant) {
            return response()->json([
                'message' => 'Solde insuffisant',
                'solde_disponible' => $compteSource->solde,
                'montant_demande' => $montant
            ], 400);
        }

        // Effectuer le virement
        $compteSource->solde -= $montant;
        $compteSource->save();

        $compteDestination->solde += $montant;
        $compteDestination->save();

        $reference = 'VIR-' . Str::random(10);

        Transaction::create([
            'compte_source_id' => $compteSource->id,
            'compte_destination_id' => $compteDestination->id,
            'montant' => $montant,
            'type' => 'virement',
            'description' => $request->description ?? 'Virement effectué',
            'reference' => $reference
        ]);

        return response()->json([
            'message' => 'Virement effectué avec succès',
            'compte_source' => $compteSource,
            'compte_destination' => $compteDestination,
            'reference' => $reference
        ], 200);
    }

    /**
     * Obtenir l'historique des transactions du compte
     */
    public function history(string $id)
    {
        $compte = CompteBancaire::where('id',$id)
            ->where('user_id',auth()->id())
            ->firstOrFail();

        $transactions = Transaction::where('compte_source_id', $compte->id)
            ->orWhere('compte_destination_id', $compte->id)
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'compte' => $compte,
            'transactions' => $transactions
        ]);
    }
}

