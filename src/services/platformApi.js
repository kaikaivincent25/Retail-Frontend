import axios from "axios";
import { apiTimeoutMs, retryRequest } from "./requestPolicy";

const platformApi = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  timeout: apiTimeoutMs,
});

platformApi.interceptors.request.use((config) => {
  return config;
});

platformApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const retriedResponse = await retryRequest(platformApi, error);
    return retriedResponse || Promise.reject(error);
  },
);

export default platformApi;

export const listPlatformUsers = (shopId) =>
  platformApi.get(`/platform/shops/${shopId}/users`).then((response) => response.data);

export const updatePlatformUser = (shopId, userId, data) =>
  platformApi.patch(`/platform/shops/${shopId}/users/${userId}`, data).then((response) => response.data);
