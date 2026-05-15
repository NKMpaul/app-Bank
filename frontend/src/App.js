import { useState, useEffect } from 'react';
import './App.css';
import Auth from './components/Auth';
import Comptes from './components/Comptes';
import Transactions from './components/Transactions';
import authService from './services/authService';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState('comptes'); // comptes, transactions
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      checkAuth();
    }
  }, []);

  const checkAuth = async () => {
    try {
      const response = await authService.me();
      setUser(response.data);
      setIsAuthenticated(true);
    } catch (err) {
      localStorage.removeItem('token');
      setIsAuthenticated(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
      localStorage.removeItem('token');
      setIsAuthenticated(false);
      setUser(null);
      setCurrentView('comptes');
    } catch (err) {
      console.error('Erreur déconnexion', err);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="App">
        <h1>🏦 App Bancaire</h1>
        <Auth onLoginSuccess={() => {
          checkAuth();
          setIsAuthenticated(true);
        }} />
      </div>
    );
  }

  return (
    <div className="App">
      <header style={{ backgroundColor: '#1976d2', color: 'white', padding: '20px', marginBottom: '20px' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ margin: 0 }}>🏦 App Bancaire</h1>
          <div>
            <span style={{ marginRight: '20px' }}>Bienvenue, <strong>{user?.name}</strong></span>
            <button onClick={handleLogout} style={{ padding: '8px 15px', cursor: 'pointer' }}>
              Déconnexion
            </button>
          </div>
        </div>
      </header>

      <nav style={{ backgroundColor: '#f5f5f5', padding: '10px', marginBottom: '20px', borderBottom: '1px solid #ddd' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <button
            onClick={() => setCurrentView('comptes')}
            style={{
              padding: '10px 15px',
              marginRight: '10px',
              backgroundColor: currentView === 'comptes' ? '#1976d2' : 'white',
              color: currentView === 'comptes' ? 'white' : 'black',
              border: '1px solid #ddd',
              cursor: 'pointer',
              borderRadius: '4px',
            }}
          >
            💰 Mes Comptes
          </button>
          <button
            onClick={() => setCurrentView('transactions')}
            style={{
              padding: '10px 15px',
              backgroundColor: currentView === 'transactions' ? '#1976d2' : 'white',
              color: currentView === 'transactions' ? 'white' : 'black',
              border: '1px solid #ddd',
              cursor: 'pointer',
              borderRadius: '4px',
            }}
          >
            📊 Transactions
          </button>
        </div>
      </nav>

      <main style={{ maxWidth: '1000px', margin: '0 auto' }}>
        {currentView === 'comptes' && <Comptes />}
        {currentView === 'transactions' && <Transactions />}
      </main>
    </div>
  );
}

export default App;

