import api from './axios.js';

export const questionSetApi = {
  list: (config) => api.get('/question-sets', config),
  get: (id, config) => api.get(`/question-sets/${id}`, config),
  create: (data) => api.post('/question-sets', data),
  update: (id, data) => api.patch(`/question-sets/${id}`, data),
  remove: (id) => api.delete(`/question-sets/${id}`),
};