import api from './api';

const compteService = {
  // Lister tous les comptes de l'utilisateur
  getAll: () => api.get('/comptes'),
  
  // Voir un compte spécifique
  getById: (id) => api.get(`/comptes/${id}`),
  
  // Créer un nouveau compte
  create: (data) => api.post('/comptes', data),
  
  // Modifier un compte
  update: (id, data) => api.patch(`/comptes/${id}`, data),
  
  // Supprimer un compte
  delete: (id) => api.delete(`/comptes/${id}`),
  
  // Effectuer un dépôt
  deposit: (id, data) => api.post(`/comptes/${id}/depot`, data),
  
  // Effectuer un retrait
  withdraw: (id, data) => api.post(`/comptes/${id}/retrait`, data),
  
  // Voir l'historique des transactions
  getHistory: (id) => api.get(`/comptes/${id}/historique`),
};

export default compteService;
