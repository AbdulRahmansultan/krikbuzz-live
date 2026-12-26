import { WS_BASE_URL } from "./apiConfig";
export interface MatchEvent {
  type:
    | "connection"
    | "ball"
    | "ball_update"
    | "ball_replay"
    | "ai_commentary"
    | "ai_commentary_update";

  id?: number;
  seq?: number;

  runs?: number;
  wickets?: number;
  overs?: number | string;

  innings?: number;
  over_number?: number;

  batter_runs?: number;
  extras?: number;
  total_runs?: number;
  is_wicket?: boolean;

  commentary?: string;
  ai_commentary?: string;

  message?: string;
  match_id?: string | number;
}

export function connectMatchSocket(
  matchId: number,
  since: number,
  onMessage: (event: MatchEvent) => void
): WebSocket {
  const socket = new WebSocket(
    `${WS_BASE_URL}/ws/matches/${matchId}/?since=${since}`
  );

  socket.onopen = () => {
    console.log("Connected to cricket match!");
  };

  socket.onmessage = (event) => {
    try {
      const data: MatchEvent = JSON.parse(event.data);

      console.log("Match event:", data);

      switch (data.type) {
        case "ball":
        case "ball_update":
          console.log("Live score update:", data);
          break;

        case "ball_replay":
          console.log("Replayed ball:", data);
          break;

        case "ai_commentary":
        case "ai_commentary_update":
          console.log("Gemini AI commentary:", data.ai_commentary);
          break;

        case "connection":
          console.log(data.message);
          break;

        default:
          console.warn("Unknown match event:", data);
      }

      onMessage(data);

    } catch (error) {
      console.error(
        "Failed to process match WebSocket message:",
        error
      );
    }
  };

  socket.onerror = (error) => {
    console.error("WebSocket error:", error);
  };

  socket.onclose = () => {
    console.log("Disconnected from cricket match.");
  };

  return socket;
}
