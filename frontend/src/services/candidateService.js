import api from './api';

export const candidateService = {
  async getCandidates() {
    const response = await api.get('/candidate');
    return response.data;
  },

  async getCandidateById(id) {
    const response = await api.get(`/candidate/${id}`);
    return response.data;
  },

  async saveCandidate(candidateData) {
    const response = await api.post('/candidate', candidateData);
    return response.data;
  },

  async updateCandidate(id, candidateData) {
    const response = await api.put(`/candidate/${id}`, candidateData);
    return response.data;
  },

  async deleteCandidate(id) {
    const response = await api.delete(`/candidate/${id}`);
    return response.data;
  },
};
