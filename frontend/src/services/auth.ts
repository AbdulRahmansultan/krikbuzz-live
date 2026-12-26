
const API_URL = "http://127.0.0.1:8000/api/auth";
const API_BASE_URL = "http://127.0.0.1:8000";

export interface LoginResponse {
  token: string;
  refresh: string;
  user: {
    id: number;
    name: string;
    email: string;
    role?: string;
  };
}

let refreshPromise: Promise<string> | null = null;

export async function loginUser(
  email: string,
  password: string
): Promise<LoginResponse> {
  const response = await fetch(`${API_URL}/login/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || data.error || JSON.stringify(data));
  }

  localStorage.setItem("token", data.token);
  localStorage.setItem("refresh", data.refresh);

  return data;
}

export function logoutUser() {
  localStorage.removeItem("token");
  localStorage.removeItem("refresh");
}

export async function refreshAccessToken(): Promise<string> {
  // Prevent multiple simultaneous refresh requests.
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const refresh = localStorage.getItem("refresh");

    if (!refresh) {
      logoutUser();
      throw new Error("Your session has expired. Please log in again.");
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/token/refresh/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refresh }),
      });

      const data = await response.json();

      if (!response.ok || !data.access) {
        logoutUser();
        throw new Error("Your session has expired. Please log in again.");
      }

      localStorage.setItem("token", data.access);

      return data.access as string;
    } catch (error) {
      logoutUser();
      throw error instanceof Error
        ? error
        : new Error("Unable to refresh your session.");
    }
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

export async function getValidAccessToken(): Promise<string> {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please log in again.");
  }

  return refreshAccessTokenIfNeeded(token);
}

async function refreshAccessTokenIfNeeded(token: string): Promise<string> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) {
      return refreshAccessToken();
    }

    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));

    // Refresh 30 seconds before expiration.
    const expiresAt = Number(payload.exp) * 1000;

    if (!expiresAt || expiresAt <= Date.now() + 30000) {
      return refreshAccessToken();
    }

    return token;
  } catch {
    return refreshAccessToken();
  }
}

export async function authenticatedFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  let token = await getValidAccessToken();

  const makeRequest = (accessToken: string) => {
    const headers = new Headers(options.headers);
    headers.set("Authorization", `Bearer ${accessToken}`);

    return fetch(url, {
      ...options,
      headers,
    });
  };

  let response = await makeRequest(token);

  if (response.status === 401) {
    token = await refreshAccessToken();
    response = await makeRequest(token);
  }

  return response;
}
