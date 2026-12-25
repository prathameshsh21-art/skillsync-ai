import api from './api';

export const interviewService = {
  async createSession(payload) {
    const res = await api.post('/interviews', payload);
    return res.data;
  },

  async listSessions() {
    const res = await api.get('/interviews');
    return res.data;
  },

  async getSession(sessionId) {
    const res = await api.get(`/interviews/${sessionId}`);
    return res.data;
  },

  async submitAnswer(sessionId, questionId, answer) {
    const res = await api.post(`/interviews/${sessionId}/questions/${questionId}/answer`, { answer });
    return res.data;
  },

  async completeSession(sessionId) {
    const res = await api.post(`/interviews/${sessionId}/complete`);
    return res.data;
  },

  async abandonSession(sessionId) {
    const res = await api.post(`/interviews/${sessionId}/abandon`);
    return res.data;
  },

  async deleteSession(sessionId) {
    const res = await api.delete(`/interviews/${sessionId}`);
    return res.data;
  },
};
