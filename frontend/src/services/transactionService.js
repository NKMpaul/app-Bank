import api from './api';

const transactionService = {
  // Effectuer un virement entre comptes
  transfer: (data) => api.post('/comptes/virement', data),
};

export default transactionService;
