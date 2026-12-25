
const API_URL = "http://127.0.0.1:8000/api/auth";

export interface LoginResponse {
  token: string;
  refresh: string;
  user: {
    id: number;
    name: string;
    email: string;
  };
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
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || data.error || JSON.stringify(data)
    );
  }

  localStorage.setItem("token", data.token);
  localStorage.setItem("refresh", data.refresh);

  return data;
}

export function logoutUser() {
  localStorage.removeItem("token");
  localStorage.removeItem("refresh");
}
