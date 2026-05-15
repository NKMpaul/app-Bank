import { useState } from 'react';
import authService from '../services/authService';

function Auth({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isLogin, setIsLogin] = useState(true);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await authService.register({
        name,
        email,
        password,
      });

      setEmail('');
      setPassword('');
      setName('');
      alert('Inscription réussie ! Vous pouvez maintenant vous connecter.');
      setIsLogin(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await authService.login({
        email,
        password,
      });

      setEmail('');
      setPassword('');
      
      if (onLoginSuccess) {
        onLoginSuccess();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Email ou mot de passe incorrect');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', borderRadius: '8px', boxShadow: '0 0 10px rgba(0,0,0,0.1)', backgroundColor: '#78c2a8' }}>
      <h2>{isLogin ? 'Connexion' : 'Inscription'}</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <form onSubmit={isLogin ? handleLogin : handleRegister}>
        {!isLogin && (
          <div style={{ marginBottom: '10px' }}>
            <input
              type="text"
              placeholder="Nom"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required={!isLogin}
              style={{ width: '60%', maxWidth: '300px', padding: '8px', borderRadius: '4px', backgroundColor: '#e5f0ec', border: 'none' }}
            />
          </div>
        )}

        <div style={{ marginBottom: '10px' }}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: '60%', maxWidth: '300px', padding: '8px', borderRadius: '4px', backgroundColor: '#e5f0ec', border: 'none' }}
          />
        </div>

        <div style={{ marginBottom: '10px' }}>
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: '60%', maxWidth: '300px', padding: '8px', borderRadius: '4px', backgroundColor: '#e5f0ec', border: 'none' }}
          />
        </div>

        <button type="submit" disabled={loading} style={{ width: '40%', maxWidth: '300px', padding: '10px', borderRadius: '4px', backgroundColor: '#5a9c7a', color: 'white', border: 'none', cursor: 'pointer' }}>
          {loading ? 'Chargement...' : (isLogin ? 'Se connecter' : 'S\'inscrire')}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '20px' }}>
        {isLogin ? 'Pas encore inscrit?' : 'Vous avez un compte?'}
        <button
          onClick={() => setIsLogin(!isLogin)}
          style={{ background: 'none', border: 'none', color: 'blue', cursor: 'pointer', textDecoration: 'underline', marginLeft: '5px' }}
        >
          {isLogin ? 'S\'inscrire' : 'Se connecter'}
        </button>
      </p>
    </div>
  );
}

export default Auth;
