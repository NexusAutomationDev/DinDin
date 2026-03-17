import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

export class ServerApiError extends Error {
  constructor(
    public status: number,
    message: string
  ) {
    super(message);
    this.name = "ServerApiError";
  }
}

async function getAccessToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get("access_token")?.value || null;
}

async function getRefreshToken(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get("refresh_token")?.value || null;
}

async function setTokens(accessToken: string, refreshToken: string) {
  const cookieStore = await cookies();
  cookieStore.set("access_token", accessToken, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24, // 1 day
    path: "/",
  });
  cookieStore.set("refresh_token", refreshToken, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: "/",
  });
}

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return false;

  try {
    const response = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
      return false;
    }

    const data = await response.json();
    await setTokens(data.accessToken, data.refreshToken);
    return true;
  } catch {
    return false;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  formData?: FormData;
};

export async function serverRequest<T>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = "GET", body, formData } = options;

  const headers: Record<string, string> = {};
  const accessToken = await getAccessToken();

  if (accessToken) {
    headers["Authorization"] = `Bearer ${accessToken}`;
  }

  if (body) {
    headers["Content-Type"] = "application/json";
  }
  // formData: não setar Content-Type — o fetch define automaticamente com boundary

  const fetchBody = formData ? formData : body ? JSON.stringify(body) : undefined;

  let response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: fetchBody,
    cache: "no-store",
  });

  // Se token expirou, tenta refresh
  if (response.status === 401 && accessToken) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      const newToken = await getAccessToken();
      headers["Authorization"] = `Bearer ${newToken}`;
      response = await fetch(`${API_URL}${endpoint}`, {
        method,
        headers,
        body: fetchBody,
        cache: "no-store",
      });
    } else {
      redirect("/login");
    }
  }

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: "Erro desconhecido" }));
    throw new ServerApiError(response.status, error.message || "Erro na requisicao");
  }

  // DELETE pode retornar 204 sem body
  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}

// API helpers para server
export const serverApi = {
  get: <T>(endpoint: string) => serverRequest<T>(endpoint, { method: "GET" }),
  post: <T>(endpoint: string, body: unknown) => serverRequest<T>(endpoint, { method: "POST", body }),
  postForm: <T>(endpoint: string, formData: FormData) => serverRequest<T>(endpoint, { method: "POST", formData }),
  put: <T>(endpoint: string, body: unknown) => serverRequest<T>(endpoint, { method: "PUT", body }),
  patch: <T>(endpoint: string, body: unknown) => serverRequest<T>(endpoint, { method: "PATCH", body }),
  delete: <T>(endpoint: string) => serverRequest<T>(endpoint, { method: "DELETE" }),
};
