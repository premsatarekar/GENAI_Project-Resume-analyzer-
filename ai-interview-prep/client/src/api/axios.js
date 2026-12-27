import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  timeout: 15000,
});

// In URLs pe 401 aaye to refresh try nahi karna
const NO_REFRESH_URLS = [
  '/auth/login',
  '/auth/register',
  '/auth/refresh',
  '/auth/logout',
  '/auth/verify-email',
  '/auth/resend-verification',
  '/auth/forgot-password',
  '/auth/reset-password',
];

let refreshPromise = null;
let onAuthFailure = null;

// AuthProvider yahan batata hai ki refresh fail hone par kya karna hai
export const setAuthFailureHandler = (handler) => {
  onAuthFailure = handler;
};

// Refresh ek hi baar chalega, baaki sab usi ka intezaar karenge
const refreshSession = () => {
  if (!refreshPromise) {
    refreshPromise = api.post('/auth/refresh').finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    const canRefresh =
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !NO_REFRESH_URLS.includes(originalRequest.url);

    if (!canRefresh) {
      return Promise.reject(error);
    }

    // Ek request ko sirf ek baar retry karenge (infinite loop se bachne ke liye)
    originalRequest._retry = true;

    try {
      await refreshSession();
      return api(originalRequest);
    } catch {
      // Refresh bhi fail, matlab session khatam
      if (onAuthFailure) {
        onAuthFailure();
      }
      return Promise.reject(error);
    }
  }
);

export default api;