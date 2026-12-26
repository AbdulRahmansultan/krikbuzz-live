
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

function saveTokens(data: LoginResponse) {
  localStorage.setItem("token", data.token);
  localStorage.setItem("refresh", data.refresh);
}

function getErrorMessage(data: any): string {
  if (!data) return "Something went wrong. Please try again.";

  if (typeof data === "string") return data;

  if (data.detail) return data.detail;
  if (data.error) return data.error;

  return Object.entries(data)
    .map(([field, messages]) => {
      const message = Array.isArray(messages)
        ? messages.join(", ")
        : String(messages);

      return `${field}: ${message}`;
    })
    .join("\n") || "Something went wrong.";
}

async function handleAuthResponse(
  response: Response
): Promise<LoginResponse> {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(getErrorMessage(data));
  }

  saveTokens(data);
  return data;
}

export async function loginUser(
  email: string,
  password: string
): Promise<LoginResponse> {
  const response = await fetch(`${API_URL}/login/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
    }),
  });

  return handleAuthResponse(response);
}

export async function registerUser(
  name: string,
  email: string,
  password: string
): Promise<LoginResponse> {
  const response = await fetch(`${API_URL}/signup/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
    }),
  });

  return handleAuthResponse(response);
}

export function logoutUser() {
  localStorage.removeItem("token");
  localStorage.removeItem("refresh");
}

let refreshPromise: Promise<string | null> | null = null;

export async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const refresh = localStorage.getItem("refresh");

    if (!refresh) {
      logoutUser();
      return null;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/token/refresh/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ refresh }),
        }
      );

      if (!response.ok) {
        logoutUser();
        return null;
      }

      const data = await response.json();

      if (!data.access) {
        logoutUser();
        return null;
      }

      localStorage.setItem("token", data.access);

      if (data.refresh) {
        localStorage.setItem("refresh", data.refresh);
      }

      return data.access as string;
    } catch {
      return null;
    }
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

function isTokenExpiring(token: string): boolean {
  try {
    const payload = token.split(".")[1];

    if (!payload) return true;

    const normalized = payload
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const decoded = JSON.parse(atob(normalized));

    if (!decoded.exp) return true;

    return decoded.exp * 1000 < Date.now() + 30000;
  } catch {
    return true;
  }
}

export async function getValidAccessToken(): Promise<string | null> {
  const token = localStorage.getItem("token");

  if (!token) return null;

  if (isTokenExpiring(token)) {
    return refreshAccessToken();
  }

  return token;
}

export async function authenticatedFetch(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = await getValidAccessToken();

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${token}`);

  let response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    const newToken = await refreshAccessToken();

    if (!newToken) {
      logoutUser();
      throw new Error("Your session has expired. Please sign in again.");
    }

    headers.set("Authorization", `Bearer ${newToken}`);

    response = await fetch(url, {
      ...options,
      headers,
    });
  }

  return response;
}
