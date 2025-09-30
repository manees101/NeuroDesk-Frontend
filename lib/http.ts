"use client";

import axios, { AxiosError, AxiosInstance, AxiosHeaders } from "axios";
import { useAuthStore } from "@/store/auth";
import type { ApiError } from "@/lib/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

function createHttp(): AxiosInstance {
  const instance = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    headers: {
      Accept: "application/json",
    },
  });

  // Request: inject token and set content-type when body is JSON
  instance.interceptors.request.use((config) => {
    const token = useAuthStore.getState().token;
    const cfg: any = config as any;
    const useAuth = cfg.auth !== false; // default true

    // Normalize headers to AxiosHeaders to satisfy Axios v1 types
    const headers = AxiosHeaders.from(config.headers);

    if (useAuth && token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const isFormData = config.data instanceof FormData;
    if (!isFormData && config.data && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    config.headers = headers;
    return config;
  });

  // Response: unwrap data and normalize errors
  instance.interceptors.response.use(
    (response) => response.data,
    (error: AxiosError) => {
      const status = error.response?.status ?? 0;
      const data: any = error.response?.data;
      const message = data?.detail || data?.message || error.message || "Request failed";
      const apiError: ApiError = { status, message, details: data };
      return Promise.reject(apiError);
    }
  );

  return instance;
}

export const http = createHttp();
export { API_BASE_URL };
