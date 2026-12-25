import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

const USER_SCOPED_KEY_PREFIXES = [
  'skillsync_candidate_profile',
  'skillsync_profile_completed',
  'skillsync_resume_uploaded',
  'skillsync_skill_analyzed',
  'skillsync_interview_completed',
];

function clearAuthAndUserCache() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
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
}

// Response interceptor to handle 401 Unauthorized
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token and cached user data if expired or invalid
      clearAuthAndUserCache();
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
