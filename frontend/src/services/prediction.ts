import { API_BASE_URL } from "./apiConfig";

const API_URL = `${API_BASE_URL}/api/matches`;
const AUTH_URL = `${API_BASE_URL}/api/token/refresh/`;
export interface PredictionRequest {
  innings: number;
  over_number: number;
  bucket: "0-5" | "6-10" | "11+";
}

export interface LeaderboardPlayer {
  rank: number;
  user_id: number;
  username: string;
  name: string;
  total_points: number;
  correct_predictions: number;
  scored_predictions: number;
}

export interface LeaderboardResponse {
  match_id: number;
  match_title: string;
  total_players: number;
  leaderboard: LeaderboardPlayer[];
  current_user: LeaderboardPlayer | null;
}

async function refreshAccessToken(): Promise<string> {
  const refresh = localStorage.getItem("refresh");

  if (!refresh) {
    throw new Error("Session expired. Please log in again.");
  }

  const response = await fetch(AUTH_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });

  const data = await response.json();

  if (!response.ok || !data.access) {
    localStorage.removeItem("token");
    localStorage.removeItem("refresh");
    throw new Error("Session expired. Please log in again.");
  }

  localStorage.setItem("token", data.access);
  return data.access;
}

async function authenticatedRequest(url: string, options: RequestInit = {}) {
  let token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please log in to continue.");
  }

  const sendRequest = (accessToken: string) =>
    fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${accessToken}`,
      },
    });

  let response = await sendRequest(token);

  if (response.status === 401) {
    token = await refreshAccessToken();
    response = await sendRequest(token);
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data === "string" ? data : JSON.stringify(data)
    );
  }

  return data;
}

export async function submitPrediction(
  matchId: number,
  prediction: PredictionRequest
) {
  return authenticatedRequest(`${API_URL}/${matchId}/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(prediction),
  });
}

export async function getLeaderboard(
  matchId: number
): Promise<LeaderboardResponse> {
  return authenticatedRequest(
    `${API_URL}/${matchId}/leaderboard/`,
    { method: "GET" }
  ) as Promise<LeaderboardResponse>;
}
