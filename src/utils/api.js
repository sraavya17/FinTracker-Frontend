import axios from 'axios';

// Default Spring Boot Port is 8080. You can change this to match your environment.
const API_BASE_URL = 'http://localhost:8080';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to attach JWT token to requests if authenticated
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('fintracker_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth helper services
export const authService = {
  login: async (email, password) => {
    const response = await apiClient.post('/api/auth/login', { email, password });
    return response.data;
  },
  
  register: async (name, email, password) => {
    const response = await apiClient.post('/api/auth/register', { name, email, password });
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('fintracker_token');
    localStorage.removeItem('fintracker_user');
  },

  getCurrentUser: () => {
    const userStr = localStorage.getItem('fintracker_user');
    return userStr ? JSON.parse(userStr) : null;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('fintracker_token');
  }
};

export default apiClient;
