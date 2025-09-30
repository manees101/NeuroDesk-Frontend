"use client";

import { http, API_BASE_URL } from "@/lib/http";
import type { Method } from "axios";

export { API_BASE_URL };

// Generic JSON request returning parsed data
type RequestOptions = { auth?: boolean; headers?: Record<string, string> } & Omit<RequestInit, "headers">;

export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, headers, auth } = options;
  const isGet = method.toUpperCase() === "GET";
  const isFormDataBody = body instanceof FormData;
  const data = isGet
    ? undefined
    : isFormDataBody
    ? (body as any)
    : body
    ? JSON.parse(typeof body === "string" ? body : JSON.stringify(body))
    : undefined;
  return http.request<T, T>({
    url: path,
    method: method as Method,
    data,
    headers,
    // @ts-expect-error custom flag consumed by interceptor
    auth,
  });
}

export async function apiUpload<T>(path: string, file: File, extra?: Record<string, string | Blob>) {
  const form = new FormData();
  form.append("file", file);
  if (extra) for (const [k, v] of Object.entries(extra)) form.append(k, v);

  return http.post<T, T>(path, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
}
