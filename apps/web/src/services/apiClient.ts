import axios, { AxiosError } from 'axios';
import type { ApiErrorPayload } from '@tenantos/shared-types';

const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000/api/v1';

export const apiClient = axios.create({
  baseURL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('tenantos_access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function extractApiErrorMessage(err: unknown): string {
  if (err instanceof AxiosError) {
    const payload = err.response?.data as { error?: ApiErrorPayload } | undefined;
    if (payload?.error?.message) return payload.error.message;
    if (err.code === 'ERR_NETWORK') {
      return 'Backend API is unreachable. Ensure the Member 1–3 backend server is running.';
    }
    return err.message;
  }
  return err instanceof Error ? err.message : 'An unexpected error occurred';
}
