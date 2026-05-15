import { useState, useEffect } from 'react';
import compteService from '../services/compteService';
import './Components.css';

function Comptes() {
  const [comptes, setComptes] = useState([]);
  const [selectedCompte, setSelectedCompte] = useState(null);
  const [montant, setMontant] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [typeOp, setTypeOp] = useState('depot');
  const [newCompteType, setNewCompteType] = useState('courant');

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

  const handleCreateCompte = async () => {
    try {
      await compteService.create({
        titulaire: 'Mon compte',
        numero_compte: `COMPTE-${Date.now()}`,
        type_compte: newCompteType,
      });
      setMessage('Compte créé avec succès !');
      loadComptes();
      setNewCompteType('courant');
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création');
    }
  };

  const handleDeposit = async () => {
    if (!selectedCompte || !montant) {
      setError('Sélectionnez un compte et entrez un montant');
      return;
    }

    try {
      const response = await compteService.deposit(selectedCompte.id, {
        montant: parseFloat(montant),
        description: 'Dépôt effectué',
      });
      setMessage(`Dépôt réussi ! Reference: ${response.data.reference}`);
      loadComptes();
      setMontant('');
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du dépôt');
    }
  };

  const handleWithdraw = async () => {
    if (!selectedCompte || !montant) {
      setError('Sélectionnez un compte et entrez un montant');
      return;
    }

    try {
      const response = await compteService.withdraw(selectedCompte.id, {
        montant: parseFloat(montant),
        description: 'Retrait effectué',
      });
      setMessage(`Retrait réussi ! Reference: ${response.data.reference}`);
      loadComptes();
      setMontant('');
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors du retrait');
    }
  };

  return (
    <div className="comptes-container">
      <h2>💰 Gestion des Comptes Bancaires</h2>

      {message && <p style={{ color: 'green' }}>{message}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div className="create-compte-section">
        <h3>Créer un nouveau compte</h3>
        <div>
          <label>Type de compte:</label>
          <select value={newCompteType} onChange={(e) => setNewCompteType(e.target.value)}>
            <option value="courant">Courant</option>
            <option value="epargne">Épargne</option>
          </select>
          <button onClick={handleCreateCompte}>➕ Créer</button>
        </div>
      </div>

      <div className="comptes-list-section">
        <h3>Mes comptes</h3>
        {comptes.length === 0 ? (
          <p>Aucun compte</p>
        ) : (
          <ul className="comptes-list">
            {comptes.map((compte) => (
              <li
                key={compte.id}
                onClick={() => setSelectedCompte(compte)}
                className={selectedCompte?.id === compte.id ? 'active' : ''}
              >
                <strong>{compte.titulaire}</strong>
                <span> - {compte.type_compte.charAt(0).toUpperCase() + compte.type_compte.slice(1)}</span>
                <br />
                N°: {compte.numero_compte}
                <br />
                Solde: <strong>{parseFloat(compte.solde).toFixed(2)} €</strong>
              </li>
            ))}
          </ul>
        )}
      </div>

      {selectedCompte && (
        <div className="operations-section">
          <h3>Opérations sur {selectedCompte.titulaire}</h3>
          <div className="solde-display">
            Solde actuel:
            <strong>{parseFloat(selectedCompte.solde).toFixed(2)} €</strong>
          </div>

          <div className="operation-options">
            <label>
              <input
                type="radio"
                value="depot"
                checked={typeOp === 'depot'}
                onChange={(e) => setTypeOp(e.target.value)}
              />
              ➕ Dépôt
            </label>
            <label>
              <input
                type="radio"
                value="retrait"
                checked={typeOp === 'retrait'}
                onChange={(e) => setTypeOp(e.target.value)}
              />
              ➖ Retrait
            </label>
          </div>

          <div className="operation-form">
            <input
              type="number"
              placeholder="Montant en €"
              value={montant}
              onChange={(e) => setMontant(e.target.value)}
              step="0.01"
              min="0"
            />
            <button onClick={typeOp === 'depot' ? handleDeposit : handleWithdraw}>
              {typeOp === 'depot' ? '✅ Effectuer un dépôt' : '✅ Effectuer un retrait'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Comptes;
