import axios from "axios";
import { clearCatalog } from "../db";

const MAX_GET_RETRIES = 2;

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

function shouldRetryGet(error) {
  const config = error.config;
  const status = error.response?.status;

  return (
    config &&
    config.method?.toLowerCase() === "get" &&
    error.code !== "ERR_CANCELED" &&
    (config.__retryCount || 0) < MAX_GET_RETRIES &&
    (!error.response || status === 408 || status >= 500)
  );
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
    if (shouldRetryGet(error)) {
      const config = error.config;
      config.__retryCount = (config.__retryCount || 0) + 1;
      await new Promise((resolve) => setTimeout(resolve, 300 * 2 ** (config.__retryCount - 1)));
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
