
const API_URL = "http://127.0.0.1:8000/api/matches";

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

function getAuthToken() {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please log in to access predictions.");
  }

  return token;
}

export async function submitPrediction(
  matchId: number,
  prediction: PredictionRequest
) {
  const token = getAuthToken();

  const response = await fetch(`${API_URL}/${matchId}/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(prediction),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data === "string" ? data : JSON.stringify(data)
    );
  }

  return data;
}

export async function getLeaderboard(
  matchId: number
): Promise<LeaderboardResponse> {
  const token = getAuthToken();

  const response = await fetch(
    `${API_URL}/${matchId}/leaderboard/`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      typeof data === "string" ? data : JSON.stringify(data)
    );
  }

  return data as LeaderboardResponse;
}
