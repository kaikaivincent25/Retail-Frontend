import axios from "axios";
import { clearCatalog } from "../db";

const DEFAULT_MAX_RETRIES = 8;
const DEFAULT_RETRY_BASE_DELAY_MS = 1000;
const DEFAULT_RETRY_MAX_DELAY_MS = 16000;

function readNonNegativeNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
}

const retrySettings = {
  maxRetries: Math.floor(readNonNegativeNumber(
    import.meta.env.VITE_API_RETRY_MAX_RETRIES,
    DEFAULT_MAX_RETRIES,
  )),
  baseDelayMs: readNonNegativeNumber(
    import.meta.env.VITE_API_RETRY_BASE_DELAY_MS,
    DEFAULT_RETRY_BASE_DELAY_MS,
  ),
  maxDelayMs: readNonNegativeNumber(
    import.meta.env.VITE_API_RETRY_MAX_DELAY_MS,
    DEFAULT_RETRY_MAX_DELAY_MS,
  ),
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

function isRetryableStatus(status) {
  return status === 408 || status === 502 || status === 503 || status === 504;
}

function getRetryDelay(error, retryCount) {
  const retryAfter = error.response?.headers?.["retry-after"];
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds) && seconds >= 0) {
      return Math.min(seconds * 1000, retrySettings.maxDelayMs);
    }

    const retryDate = Date.parse(retryAfter);
    if (Number.isFinite(retryDate)) {
      return Math.min(
        Math.max(retryDate - Date.now(), 0),
        retrySettings.maxDelayMs,
      );
    }
  }

  return Math.min(
    retrySettings.baseDelayMs * 2 ** (retryCount - 1),
    retrySettings.maxDelayMs,
  );
}

function shouldRetryRequest(error) {
  const config = error.config;
  const method = config?.method?.toLowerCase();
  const status = error.response?.status;
  const retryCount = config?.__retryCount || 0;

  if (!config || error.code === "ERR_CANCELED" || retryCount >= retrySettings.maxRetries) {
    return false;
  }

  if (method === "get") {
    return !error.response || isRetryableStatus(status) || status >= 500;
  }

  return method === "post" && config.url === "/auth/login" &&
    (!error.response || isRetryableStatus(status));
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("retail_access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  const csrf = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith("csrf_token="))
    ?.split("=")[1];
  if (csrf) {
    config.headers["X-CSRF-Token"] = decodeURIComponent(csrf);
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (shouldRetryRequest(error)) {
      const config = error.config;
      config.__retryCount = (config.__retryCount || 0) + 1;
      const delay = getRetryDelay(error, config.__retryCount);
      await new Promise((resolve) => setTimeout(resolve, delay));
      return api.request(config);
    }

    const detail = String(error.response?.data?.detail || "").toLowerCase();
    const subscriptionBlocked = detail.includes("subscription is inactive") || detail.includes("subscription has expired");
    const currentPath = window.location.pathname;
    const isPublicPage = currentPath.startsWith("/shop/") || currentPath === "/track-order";
    if (error.response?.status === 402 && subscriptionBlocked && !isPublicPage && currentPath !== "/billing") {
      window.location.href = "/billing";
      return Promise.reject(error);
    }
    if (error.response?.status === 401) {
      try {
        await clearCatalog();
      } catch (cleanupError) {
        console.error("Failed to clear the cached product catalogue after authentication expired.", cleanupError);
      }
      if ("caches" in window) {
        caches.delete("api-variants");
      }
      localStorage.removeItem("retail_user");
      localStorage.removeItem("retail_access_token");
      if (currentPath !== "/login" && !isPublicPage) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
