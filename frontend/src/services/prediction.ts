
const API_URL = "http://127.0.0.1:8000/api/matches";

interface PredictionRequest {
  innings: number;
  over_number: number;
  bucket: "0-5" | "6-10" | "11+";
}

export async function submitPrediction(
  matchId: number,
  prediction: PredictionRequest
) {
  const token = localStorage.getItem("token");

  if (!token) {
    throw new Error("Please log in before submitting a prediction.");
  }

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
