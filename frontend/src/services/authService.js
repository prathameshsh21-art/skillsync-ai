import api from './api';

const USER_SCOPED_KEY_PREFIXES = [
  'skillsync_candidate_profile',
  'skillsync_profile_completed',
  'skillsync_resume_uploaded',
  'skillsync_skill_analyzed',
  'skillsync_interview_completed',
];

function normalizeEmail(email) {
  return email ? String(email).trim().toLowerCase() : '';
}

function getUserStorageKey(baseKey, email) {
  const normalized = normalizeEmail(email || authService.getCurrentUser()?.email);
  return normalized ? `${baseKey}:${normalized}` : null;
}

export const authService = {
  async register(data) {
    const response = await api.post('/auth/register', {
      name: data.name,
      email: data.email,
      password: data.password,
    });
    if (response.data && response.data.token) {
      this.clearCachedUserData();
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify({ email: normalizeEmail(data.email) }));
    }
    return response.data;
  },

  async login(credentials) {
    const response = await api.post('/auth/login', credentials);
    if (response.data && response.data.token) {
      this.clearCachedUserData();
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify({ email: normalizeEmail(credentials.email) }));
    }
    return response.data;
  },

  logout() {
    this.clearCachedUserData();
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  clearCachedUserData() {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (
        key &&
        USER_SCOPED_KEY_PREFIXES.some(
          (prefix) => key === prefix || key.startsWith(`${prefix}:`)
        )
      ) {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach((key) => localStorage.removeItem(key));
  },

  getScopedItem(baseKey, email) {
    const key = getUserStorageKey(baseKey, email);
    return key ? localStorage.getItem(key) : null;
  },

  setScopedItem(baseKey, value, email) {
    const key = getUserStorageKey(baseKey, email);
    if (key) {
      localStorage.setItem(key, value);
    }
  },

  removeScopedItem(baseKey, email) {
    const key = getUserStorageKey(baseKey, email);
    if (key) {
      localStorage.removeItem(key);
    }
  },

  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  getToken() {
    return localStorage.getItem('token');
  },

  isAuthenticated() {
    return !!localStorage.getItem('token');
  },
};
