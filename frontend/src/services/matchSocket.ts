
export interface MatchEvent {
  type: "connection" | "ball" | "ball_replay";
  seq?: number;
  runs?: number;
  wickets?: number;
  overs?: number;
  commentary?: string;
  message?: string;
  match_id?: string;
}

export function connectMatchSocket(
  matchId: number,
  since: number,
  onMessage: (event: MatchEvent) => void
): WebSocket {
  const socket = new WebSocket(
    `ws://127.0.0.1:8000/ws/matches/${matchId}/?since=${since}`
  );

  socket.onopen = () => {
    console.log("Connected to cricket match!");
  };

  socket.onmessage = (event) => {
    const data: MatchEvent = JSON.parse(event.data);

    console.log("Match event:", data);

    onMessage(data);
  };

  socket.onerror = (error) => {
    console.error("WebSocket error:", error);
  };

  socket.onclose = () => {
    console.log("Disconnected from cricket match.");
  };

  return socket;
}
