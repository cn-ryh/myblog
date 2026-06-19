import axios, { type AxiosInstance, type InternalAxiosRequestConfig } from "axios";
import type { ApiResponse } from "@/types";

const baseURL = "/api";

const client: AxiosInstance = axios.create({
  baseURL,
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("auth_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.data) {
      const apiError = error.response.data as ApiResponse<unknown>;
      if (apiError.error) {
        const msg = apiError.error.message || "Unknown error";
        if (
          (apiError.error.code === "UNAUTHORIZED" || error.response.status === 401) &&
          typeof window !== "undefined" &&
          window.location.pathname.startsWith("/admin") &&
          window.location.pathname !== "/admin/login"
        ) {
          localStorage.removeItem("auth_token");
          window.location.href = "/admin/login";
        }
        return Promise.reject(new Error(msg));
      }
    }
    return Promise.reject(error);
  }
);

export default client;
