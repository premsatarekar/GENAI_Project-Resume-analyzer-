import api from './axios.js';

export const answerApi = {
  generate: (setId, data) => api.post(`/question-sets/${setId}/generate`, data),
  list: (setId, config) => api.get(`/question-sets/${setId}/answers`, config),
  usage: (config) => api.get('/usage', config),
};