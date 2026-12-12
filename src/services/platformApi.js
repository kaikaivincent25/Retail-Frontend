import axios from "axios";

const platformApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
});

platformApi.interceptors.request.use((config) => {
  const token = localStorage.getItem("platform_access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;

  const csrf = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith("csrf_token="))
    ?.split("=")[1];
  if (csrf) config.headers["X-CSRF-Token"] = decodeURIComponent(csrf);
  return config;
});

export default platformApi;

export const listPlatformUsers = (shopId) =>
  platformApi.get(`/platform/shops/${shopId}/users`).then((response) => response.data);

export const updatePlatformUser = (shopId, userId, data) =>
  platformApi.patch(`/platform/shops/${shopId}/users/${userId}`, data).then((response) => response.data);
