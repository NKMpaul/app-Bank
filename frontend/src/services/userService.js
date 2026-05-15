import api from './api';

const userService = {
  // Lister tous les utilisateurs (admin only)
  getAll: () => api.get('/users'),
  
  // Voir un utilisateur (admin only)
  getById: (id) => api.get(`/users/${id}`),
  
  // Créer un utilisateur (admin only)
  create: (data) => api.post('/users', data),
  
  // Modifier un utilisateur (admin only)
  update: (id, data) => api.patch(`/users/${id}`, data),
  
  // Supprimer un utilisateur (admin only)
  delete: (id) => api.delete(`/users/${id}`),
};

export default userService;
