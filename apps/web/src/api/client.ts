const API_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1";

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status: number, code = "REQUEST_FAILED") {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.code = code;
  }
}

async function tryRefreshAccessToken(): Promise<string | null> {
  const refreshToken = localStorage.getItem("refreshToken");
  if (!refreshToken) return null;

  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as {
      data?: { accessToken?: string; refreshToken?: string };
    };
    if (json.data?.accessToken) {
      localStorage.setItem("accessToken", json.data.accessToken);
      if (json.data.refreshToken) {
        localStorage.setItem("refreshToken", json.data.refreshToken);
      }
      return json.data.accessToken;
    }
    return null;
  } catch {
    return null;
  }
}

export async function apiRequest<T = unknown>(
  path: string,
  options: RequestInit = {},
  retryOn401 = true
): Promise<T> {
  const token = localStorage.getItem("accessToken");
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (res.status === 401 && retryOn401 && !path.startsWith("/auth/")) {
    const newAccessToken = await tryRefreshAccessToken();
    if (newAccessToken) {
      return apiRequest<T>(path, options, false);
    }
    window.dispatchEvent(new CustomEvent("tenantos:session-expired"));
  }

  const json = (await res.json().catch(() => ({}))) as {
    data?: T;
    error?: string;
    message?: string;
  };

  if (!res.ok) {
    throw new ApiClientError(
      json.message || "Request failed",
      res.status,
      json.error || "REQUEST_FAILED"
    );
  }

  return (json.data ?? json) as T;
}
