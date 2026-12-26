
import {
  authenticatedFetch,
  getValidAccessToken,
} from "./auth";
import { API_BASE_URL, WS_BASE_URL } from "./apiConfig";

export interface ChatMessage {
  id: number;
  match: number;
  user: number;
  username: string;
  message: string;
  created_at: string;
}

export interface ChatMessagesResponse {
  match_id: number;
  total_messages: number;
  messages: ChatMessage[];
}

async function readResponse(response: Response) {
  return response.json().catch(() => ({}));
}

// Get the latest chat messages.
export async function getChatMessages(
  matchId: number
): Promise<ChatMessagesResponse> {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/api/matches/${matchId}/chat/`
  );

  const data = await readResponse(response);

  if (!response.ok) {
    throw new Error(
      data.error || data.detail || "Failed to load chat messages."
    );
  }

  return data as ChatMessagesResponse;
}

// Send a chat message using REST API.
export async function sendChatMessage(
  matchId: number,
  message: string
): Promise<{ message: string; chat: ChatMessage }> {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/api/matches/${matchId}/chat/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    }
  );

  const data = await readResponse(response);

  if (!response.ok) {
    throw new Error(
      data.error || data.detail || "Failed to send message."
    );
  }

  return data as { message: string; chat: ChatMessage };
}

// Connect to the real-time chat WebSocket.
export async function connectChatSocket(
  matchId: number,
  onMessage: (message: ChatMessage) => void,
  onError?: (error: Event) => void
): Promise<WebSocket> {
  const token = await getValidAccessToken();

  if (!token) {
    throw new Error("Your session has expired. Please sign in again.");
  }

  const url = new URL(
  `${WS_BASE_URL}/ws/chat/${matchId}/`
);

  url.searchParams.set("token", token);

  const socket = new WebSocket(url.toString());

  socket.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);

      if (data.type === "chat_message") {
        onMessage(data.message);
      } else if (
        data.type === "moderation_error" ||
        data.type === "rate_limit_error" ||
        data.type === "error"
      ) {
        console.warn("Chat server:", data.message);
      }
    } catch {
      console.error("Unable to parse chat WebSocket message.");
    }
  };

  socket.onerror = (event) => {
    console.error("Chat WebSocket connection error.");
    onError?.(event);
  };

  return socket;
}
