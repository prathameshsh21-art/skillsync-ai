import api from './api';

export const chatService = {
  async getConversations() {
    const response = await api.get('/conversations');
    return response.data;
  },

  async createConversation(data = {}) {
    const response = await api.post('/conversations', data);
    return response.data;
  },

  async getConversation(id) {
    const response = await api.get(`/conversations/${id}`);
    return response.data;
  },

  async sendMessage(id, message) {
    const response = await api.post(`/conversations/${id}/messages`, { message });
    return response.data;
  },

  async deleteConversation(id) {
    const response = await api.delete(`/conversations/${id}`);
    return response.data;
  },

  async getProviderStatus() {
    const response = await api.get('/conversations/provider-status');
    return response.data;
  },
};
