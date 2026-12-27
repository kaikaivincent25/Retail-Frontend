import axios from "axios";
import { clearCatalog } from "../db";
import { apiTimeoutMs, retryRequest } from "./requestPolicy";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  timeout: apiTimeoutMs,
});

api.interceptors.request.use((config) => {
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const retriedResponse = await retryRequest(api, error);
    if (retriedResponse) return retriedResponse;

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
