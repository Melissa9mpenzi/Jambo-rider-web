import axios from "axios";
import pinia from "@/stores";
import { useAuthStore } from "@/stores/auth";
import { useUiStore } from "@/stores/ui";

// Create API instance with baseURL from environment or fallback to /api
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "/api",
});

// Public API instance for unauthenticated endpoints
const publicApi = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || "/api",
});

// Singleton refresh promise — prevents race condition where multiple simultaneous
// 401 responses each trigger their own refresh, causing the second to use an
// already-blacklisted token and log the user out.
let _refreshPromise = null;

const refreshAccessToken = () => {
  if (_refreshPromise) return _refreshPromise;

  _refreshPromise = (async () => {
    const auth = useAuthStore(pinia);
    if (!auth?.refresh) {
      throw new Error("No refresh token available");
    }

    const baseURL = import.meta.env.VITE_API_BASE || "/api";
    const response = await axios.post(`${baseURL}/users/auth/token/refresh/`, {
      refresh: auth.refresh,
    });

    // Update tokens in store and storage
    auth.token = response.data.access;
    if (response?.data?.refresh) {
      auth.refresh = response.data.refresh;
      localStorage.setItem("refresh", auth.refresh);
    }
    localStorage.setItem("token", auth.token);

    return response.data;
  })().finally(() => {
    _refreshPromise = null;
  });

  return _refreshPromise;
};

const getAuthStore = () => useAuthStore(pinia);
const getUiStore = () => useUiStore(pinia);

// Public endpoints that should NOT be protected by auth
const publicEndpoints = [
  "/users/auth/verify-email/",
  "/users/auth/login/stage1/",
  "/users/auth/login/stage2/",
  "/users/auth/password-reset/request/",
  "/users/auth/password-reset/confirm/",
];

const isPublicEndpoint = (url) => {
  return publicEndpoints.some((endpoint) => url.includes(endpoint));
};

// Request interceptor - add auth token to headers
api.interceptors.request.use((config) => {
  const auth = getAuthStore();
  const isPublic = isPublicEndpoint(config.url);

  // Only add token if authenticated AND not a public endpoint
  if (auth?.token && !isPublic) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }
  return config;
});

// Response interceptor - handle errors and token refresh
api.interceptors.response.use(
  (r) => r,
  (error) => {
    const { response, config } = error || {};

    // Show rate limit toast message
    try {
      const ui = getUiStore();
      if (response && response.status === 429) {
        ui.addToast({
          type: "error",
          message: response.data?.detail || "Too many requests — please slow down",
        });
      }
    } catch (e) {
      console.warn("[API] Failed to show toast:", e);
    }

    // Handle 401 Unauthorized - attempt token refresh
    if (
      response &&
      response.status === 401 &&
      !config.__isRetryRequest &&
      !isPublicEndpoint(config.url)
    ) {
      const auth = getAuthStore();
      if (auth?.refresh) {
        config.__isRetryRequest = true;
        return refreshAccessToken()
          .then((tokenData) => {
            // Retry original request with new token
            config.headers = config.headers || {};
            config.headers.Authorization = `Bearer ${tokenData.access}`;
            const baseURL = import.meta.env.VITE_API_BASE || "/api";
            config.baseURL = baseURL;
            return api(config);
          })
          .catch(() => {
            // Refresh failed - redirect to login
            const basePath = import.meta.env.VITE_BASE_PATH || import.meta.env.BASE_URL || "/";
            const normalizedBase = basePath.endsWith("/") ? basePath : `${basePath}/`;
            window.location.href = `${normalizedBase}auth/login`;
            return Promise.reject(error);
          });
      } else {
        // No refresh token - redirect to login
        const basePath = import.meta.env.VITE_BASE_PATH || import.meta.env.BASE_URL || "/";
        const normalizedBase = basePath.endsWith("/") ? basePath : `${basePath}/`;
        window.location.href = `${normalizedBase}auth/login`;
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  }
);

// Response interceptor for public API - handle errors (no auth refresh)
publicApi.interceptors.response.use(
  (r) => r,
  (error) => {
    const { response } = error || {};

    // Show rate limit toast message
    try {
      const ui = getUiStore();
      if (response && response.status === 429) {
        ui.addToast({
          type: "error",
          message: response.data?.detail || "Too many requests — please slow down",
        });
      }
    } catch (e) {
      console.warn("[API] Failed to show toast:", e);
    }

    return Promise.reject(error);
  }
);

export default api;
export { publicApi };
