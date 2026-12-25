import api from './api';

export const resumeService = {
  async uploadResume(file) {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/resumes/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  async getResumes() {
    const response = await api.get('/resumes');
    return response.data;
  },

  async getResume(id) {
    const response = await api.get(`/resumes/${id}`);
    return response.data;
  },

  async downloadResume(id, originalFilename = 'resume') {
    const response = await api.get(`/resumes/${id}/download`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', originalFilename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  async deleteResume(id) {
    const response = await api.delete(`/resumes/${id}`);
    return response.data;
  },

  async analyzeResume(id, jobDescription = '') {
    const payload = jobDescription && jobDescription.trim()
      ? { jobDescription: jobDescription.trim() }
      : {};
    const response = await api.post(`/resumes/${id}/analyze`, payload);
    return response.data;
  },

  async getAnalyses(id) {
    const response = await api.get(`/resumes/${id}/analyses`);
    return response.data;
  },

  async getAnalysis(analysisId) {
    const response = await api.get(`/analyses/${analysisId}`);
    return response.data;
  },
};
