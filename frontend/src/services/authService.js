import api from './api';

const authService = {
  register: (data) => api.post('/register', data),

  login: async (credentials) => {
    const response = await api.post('/login', credentials);
    
    // Adapter selon ce que retourne ton API Laravel :
    const token = response.data.token || response.data.access_token;
    if (token) {
      localStorage.setItem('token', token);
    }

    return response;
  },

  logout: () => {
    localStorage.removeItem('token');
    return api.post('/logout');
  },

  me: () => api.get('/me'),
};

export default authService;
