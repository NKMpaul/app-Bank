import { useState, useEffect } from 'react';
import compteService from '../services/compteService';
import transactionService from '../services/transactionService';
import './Components.css';

function Transactions() {
  const [comptes, setComptes] = useState([]);
  const [selectedCompte, setSelectedCompte] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [compteDest, setCompteDest] = useState('');
  const [montant, setMontant] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadComptes();
  }, []);

  const loadComptes = async () => {
    try {
      const response = await compteService.getAll();
      setComptes(response.data);
    } catch (err) {
      setError('Erreur lors du chargement des comptes');
    }
  };

  const loadTransactions = async (compteId) => {
    try {
      const response = await compteService.getHistory(compteId);
      setTransactions(response.data.transactions);
    } catch (err) {
      setError('Erreur lors du chargement des transactions');
    }
  };

  const handleSelectCompte = (compte) => {
    setSelectedCompte(compte);
    loadTransactions(compte.id);
    setError('');
  };

  const handleTransfer = async () => {
    if (!selectedCompte || !compteDest || !montant) {
      setError('Remplissez tous les champs');
      return;
    }

    try {
      const response = await transactionService.transfer({
        compte_source_id: selectedCompte.id,
        compte_destination_id: parseInt(compteDest),
        montant: parseFloat(montant),
        description: 'Virement effectué',
      });

      setMessage(`Virement réussi ! Reference: ${response.data.reference}`);
      loadComptes();
      loadTransactions(selectedCompte.id);
      setMontant('');
      setCompteDest('');
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du virement');
    }
  };

  return (
    <div className="transactions-container">
      <h2>📊 Transactions et Virements</h2>

      {message && <p style={{ color: 'green' }}>{message}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div className="transactions-grid">
        {/* Sélection et virement */}
        <div className="transfer-section">
          <h3>➡️ Effectuer un virement</h3>
          <div className="transfer-inputs">
            <label>Compte source:</label>
            <select onChange={(e) => handleSelectCompte(comptes.find((c) => c.id === parseInt(e.target.value)))}>
              <option>-- Sélectionner un compte --</option>
              {comptes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.titulaire} - {parseFloat(c.solde).toFixed(2)} €
                </option>
              ))}
            </select>

            {selectedCompte && (
              <>
                <label>Compte destination:</label>
                <select value={compteDest} onChange={(e) => setCompteDest(e.target.value)}>
                  <option>-- Sélectionner un compte --</option>
                  {comptes
                    .filter((c) => c.id !== selectedCompte.id)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.titulaire} ({c.numero_compte})
                      </option>
                    ))}
                </select>

                <label>Montant en €:</label>
                <input
                  type="number"
                  placeholder="Montant"
                  value={montant}
                  onChange={(e) => setMontant(e.target.value)}
                  step="0.01"
                  min="0"
                />

                <button onClick={handleTransfer}>✅ Effectuer le virement</button>
              </>
            )}
          </div>
        </div>

        {/* Historique */}
        <div className="history-section">
          <h3>📋 Historique des transactions</h3>
          {selectedCompte ? (
            transactions.length === 0 ? (
              <p>Aucune transaction</p>
            ) : (
              <div className="history-list">
                {transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className={`transaction-item ${tx.type}`}
                  >
                    <strong>
                      {tx.type === 'depot' ? '➕ DÉPÔT' : tx.type === 'retrait' ? '➖ RETRAIT' : '➡️ VIREMENT'}
                    </strong>
                    <div>Montant: {parseFloat(tx.montant).toFixed(2)} €</div>
                    <div>Ref: {tx.reference}</div>
                    <small>{new Date(tx.created_at).toLocaleDateString('fr-FR', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}</small>
                  </div>
                ))}
              </div>
            )
          ) : (
            <p>Sélectionnez un compte pour voir l'historique</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Transactions;
