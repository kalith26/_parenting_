const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api/v1";

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem("littlesteps_access_token");
}

export function setTokens(access: string, refresh: string) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem("littlesteps_access_token", access);
  sessionStorage.setItem("littlesteps_refresh_token", refresh);
}

export function clearTokens() {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem("littlesteps_access_token");
  sessionStorage.removeItem("littlesteps_refresh_token");
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAccessToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(err.detail || "Something went wrong");
  }
  return res.json();
}
