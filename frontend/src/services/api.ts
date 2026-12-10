import axios from 'axios';

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken(): string | null {
  return accessToken;
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' }
});

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

interface RefreshWaiter {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}
let isRefreshing = false;
let waiting: RefreshWaiter[] = [];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;
    const isRefreshRequest =
      typeof config?.url === 'string' && config.url.includes('/auth/refresh');

    if (response?.status === 401 && !config._retry && !isRefreshRequest) {
      config._retry = true; // Mark this request as retried

      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const refreshResponse = await api.post('/auth/refresh');
          const newToken = refreshResponse.data.data?.accessToken;
          
          setAccessToken(newToken);
          
          waiting.forEach(({ resolve }) => resolve(newToken));
          waiting = [];
          
          config.headers.Authorization = `Bearer ${newToken}`;
          return api(config);
        } catch (refreshError) {
          setAccessToken(null);
          const pending = waiting;
          waiting = [];
          pending.forEach(({ reject }) => reject(refreshError));
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }

      return new Promise((resolve, reject) => {
        waiting.push({
          resolve: (token) => {
            config.headers.Authorization = `Bearer ${token}`;
            resolve(api(config));
          },
          reject
        });
      });
    }

    return Promise.reject(error);
  }
);

export default api;
