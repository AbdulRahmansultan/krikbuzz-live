
const API_URL = "http://127.0.0.1:8000/api/auth";

export interface LoginResponse {
  token: string;
  user: {
    id: number;
    username: string;
    first_name?: string;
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
    body: JSON.stringify({
      email,
      password,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || data.error ||
      (typeof data === "string" ? data : JSON.stringify(data))
    );
  }

  localStorage.setItem("token", data.token);

  return data;
}
