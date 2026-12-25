import api from './api';

export const skillGapService = {
  async analyzeSkillGaps(payload) {
    const res = await api.post('/skill-gaps/analyze', payload || {});
    return res.data;
  },

  async getSkillGaps() {
    const res = await api.get('/skill-gaps');
    return res.data;
  },

  async getSkillGapById(id) {
    const res = await api.get(`/skill-gaps/${id}`);
    return res.data;
  },

  async deleteSkillGap(id) {
    const res = await api.delete(`/skill-gaps/${id}`);
    return res.data;
  },

  async generateLearningPlan(payload) {
    const res = await api.post('/learning-plans/generate', payload);
    return res.data;
  },

  async getLearningPlans() {
    const res = await api.get('/learning-plans');
    return res.data;
  },

  async getLearningPlanById(planId) {
    const res = await api.get(`/learning-plans/${planId}`);
    return res.data;
  },

  async updateTaskStatus(taskId, status) {
    const res = await api.patch(`/learning-plans/tasks/${taskId}/status`, { status });
    return res.data;
  },

  async deleteLearningPlan(planId) {
    const res = await api.delete(`/learning-plans/${planId}`);
    return res.data;
  },
};
