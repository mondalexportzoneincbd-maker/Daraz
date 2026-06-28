
// utils/axiosInstance.js
import axios from 'axios';
import { toast } from 'react-toastify';

// Smart backend URL detection
const getBackendUrl = () => {
  const hostname = window.location.hostname;

  // Development - localhost
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:4000';
  }

  // Production - your Render backend
  return 'https://mondal-export-zone-backend.onrender.com';
};

const BACKEND_URL = getBackendUrl();
let csrfTokenCache = '';

const decodeJwtPayload = (token) => {
  try {
    const payload = token?.split('.')?.[1];
    if (!payload) return null;
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
};

const isAdminJwt = (token) => {
  const payload = decodeJwtPayload(token);
  return payload?.role === 'admin';
};


const getCsrfToken = async () => {
  if (csrfTokenCache) return csrfTokenCache;
  const response = await axios.get(`${BACKEND_URL}/api/security/csrf-token`, { withCredentials: true });
  csrfTokenCache = response.data?.csrfToken || '';
  return csrfTokenCache;
};

// Create axios instance
const axiosInstance = axios.create({
  baseURL: BACKEND_URL,
  timeout: 30000,
  withCredentials: true, // Important for cookies
});

// ✅ FIXED: Token retrieval strategy
const getAuthToken = () => {
  // PRIORITY 1: Check adminToken in localStorage
  const localAdminToken = localStorage.getItem('adminToken');
  if (localAdminToken) {
    console.log('🔑 Admin token found in localStorage');
    return localAdminToken;
  }

  // PRIORITY 2: Check adminToken in sessionStorage
  const sessionAdminToken = sessionStorage.getItem('adminToken');
  if (sessionAdminToken) {
    console.log('🔑 Admin token found in sessionStorage');
    return sessionAdminToken;
  }

  // PRIORITY 3: Check for adminToken in localStorage
  // PRIORITY 3: fallback for legacy installs that previously stored admin JWT as `token`
  const legacyToken = localStorage.getItem('token') || sessionStorage.getItem('token');
  if (legacyToken && isAdminJwt(legacyToken)) {
    console.log('🔑 Legacy admin token found; migrating to adminToken');
    localStorage.setItem('adminToken', legacyToken);
    return legacyToken;
  }

  console.log('❌ No token found in any storage location');
  return null;
};

// ✅ FIXED: Request interceptor with proper token handling
axiosInstance.interceptors.request.use(
  async (config) => {
    const token = getAuthToken();

    // Add JWT token to headers if available
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('📤 Request to:', config.url, '✅ with token');
    } else {
      console.log('📤 Request to:', config.url, '❌ without token');
    }

    const method = String(config.method || 'get').toUpperCase();
    const isStateChanging = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
    if (isStateChanging && !config.url?.includes('/api/security/csrf-token')) {
      const csrfToken = await getCsrfToken();
      if (csrfToken) {
        config.headers['x-csrf-token'] = csrfToken;
      }
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ✅ FIXED: Response interceptor with better error handling
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('📥 Response from:', response.config.url, 'status:', response.status);

    const rotatedCsrf = response.headers?.['x-csrf-token'];
    if (rotatedCsrf) csrfTokenCache = rotatedCsrf;

    // If response contains a new token (like from refresh endpoint), store it
    if (response.data?.token) {
      localStorage.setItem('adminToken', response.data.token);
      console.log('🔄 New admin token stored from response');
    }

    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    console.error('❌ Response error:', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.response?.data?.message || error.message
    });

    // Handle network errors
    if (!error.response) {
      toast.error('🌐 Network error - cannot connect to server');
      return Promise.reject(error);
    }

    const status = error.response.status;
    const errorData = error.response.data;

    // Handle 401 Unauthorized errors
    if (status === 401) {
      // Check if this is a login attempt (don't show redirect for login failures)
      const isLoginEndpoint = originalRequest.url?.includes('/login') ||
        originalRequest.url?.includes('/admin');

      // Clear all tokens on 401 (they might be invalid)

      localStorage.removeItem('adminToken');

      sessionStorage.removeItem('adminToken');

      if (!isLoginEndpoint && !window.location.pathname.includes('/login')) {
        toast.error('🔑 Session expired. Please login again.');

        setTimeout(() => {
          window.location.href = '/admin/login';
        }, 1500);
      } else {
        // For login failures, just show the error message
        toast.error(errorData?.message || 'Authentication failed');
      }
    }
    // Handle 403 Forbidden
    else if (status === 403) {
      toast.error('🚫 Access denied. Admin privileges required.');
    }
    // Handle 404 Not Found
    else if (status === 404) {
      toast.error(`📡 API endpoint not found`);
    }
    // Handle 500 Server Error
    else if (status >= 500) {
      toast.error('🔧 Server error - please try again later');
    }
    // Handle validation errors
    else if (status === 422 || status === 400) {
      toast.error(errorData?.message || 'Validation failed');
    }
    // Handle other errors
    else {
      toast.error(errorData?.message || 'Something went wrong');
    }

    return Promise.reject(error);
  }
);

// ✅ Helper function to store token after login
export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('adminToken', token);
    sessionStorage.setItem('adminToken', token);

    console.log('✅ Admin auth token stored successfully');
  }
};

// ✅ Helper function to clear auth tokens
export const clearAuthTokens = () => {

  localStorage.removeItem('adminToken');

  sessionStorage.removeItem('adminToken');
  console.log('🧹 Admin auth tokens cleared');
};

// ✅ Helper function to check if user is authenticated
export const isAuthenticated = () => {
  return !!getAuthToken();
};

// ✅ Helper function to check if user is admin
export const isAdmin = () => {
  const token = getAuthToken();
  if (!token) return false;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.role === 'admin';
  } catch (e) {
    return false;
  }
};


export default axiosInstance;