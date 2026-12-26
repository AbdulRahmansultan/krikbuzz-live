import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  getChatMessages,
  sendChatMessage,
  connectChatSocket,
  type ChatMessage,
} from "../services/chat";

interface ChatPanelProps {
  matchId: number;
}

type ConnectionStatus =
  | "connecting"
  | "connected"
  | "reconnecting";

function ChatPanel({ matchId }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("connecting");

  const socketRef = useRef<WebSocket | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);

  const reconnectTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  const reconnectAttemptsRef = useRef(0);
  const fetchingHistoryRef = useRef(false);
  const sendingRef = useRef(false);
  const shouldAutoScrollRef = useRef(true);

  const mergeMessages = useCallback(
    (incoming: ChatMessage[]) => {
      setMessages((previous) => {
        const messageMap = new Map<number, ChatMessage>();

        previous.forEach((item) => {
          messageMap.set(item.id, item);
        });

        incoming.forEach((item) => {
          messageMap.set(item.id, item);
        });

        return Array.from(messageMap.values()).sort(
          (a, b) =>
            new Date(a.created_at).getTime() -
            new Date(b.created_at).getTime()
        );
      });
    },
    []
  );

  const loadMessages = useCallback(async () => {
    if (fetchingHistoryRef.current) return;

    fetchingHistoryRef.current = true;

    try {
      const data = await getChatMessages(matchId);

      mergeMessages(data.messages);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load chat messages."
      );
    } finally {
      fetchingHistoryRef.current = false;
      setLoading(false);
    }
  }, [matchId, mergeMessages]);

  useEffect(() => {
    let stopped = false;
    let currentSocket: WebSocket | null = null;
    let connectionAttempt = 0;

    const clearReconnectTimer = () => {
      if (reconnectTimerRef.current !== null) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
    };

    const scheduleReconnect = () => {
      if (stopped || reconnectTimerRef.current !== null) {
        return;
      }

      setConnectionStatus("reconnecting");

      const delay = Math.min(
        1000 * 2 ** reconnectAttemptsRef.current,
        15000
      );

      reconnectAttemptsRef.current += 1;

      reconnectTimerRef.current = setTimeout(() => {
        reconnectTimerRef.current = null;
        void connect();
      }, delay);
    };

    const connect = async () => {
      if (stopped) return;

      const attemptId = ++connectionAttempt;

      try {
        setConnectionStatus(
          reconnectAttemptsRef.current === 0
            ? "connecting"
            : "reconnecting"
        );

        const socket = await connectChatSocket(
          matchId,
          (incomingMessage: ChatMessage) => {
            if (stopped || attemptId !== connectionAttempt) {
              return;
            }

            mergeMessages([incomingMessage]);
          }
        );

        if (stopped || attemptId !== connectionAttempt) {
          socket.close();
          return;
        }

        currentSocket = socket;
        socketRef.current = socket;

        socket.onopen = () => {
          if (stopped || attemptId !== connectionAttempt) {
            return;
          }

          reconnectAttemptsRef.current = 0;
          setConnectionStatus("connected");
          setError("");

          void loadMessages();
        };

        socket.onerror = () => {
          if (stopped || attemptId !== connectionAttempt) {
            return;
          }

          setConnectionStatus("reconnecting");
        };

        socket.onclose = () => {
          if (stopped || attemptId !== connectionAttempt) {
            return;
          }

          currentSocket = null;
          socketRef.current = null;

          scheduleReconnect();
        };
      } catch (err) {
        if (stopped || attemptId !== connectionAttempt) {
          return;
        }

        console.error(
          "Unable to establish chat connection:",
          err
        );

        scheduleReconnect();
      }
    };

    setMessages([]);
    setMessage("");
    setLoading(true);
    setError("");
    setConnectionStatus("connecting");
    shouldAutoScrollRef.current = true;

    reconnectAttemptsRef.current = 0;
    fetchingHistoryRef.current = false;

    void loadMessages();
    void connect();

    return () => {
      stopped = true;
      connectionAttempt++;

      clearReconnectTimer();

      const socket = currentSocket;

      currentSocket = null;
      socketRef.current = null;

      if (socket) {
        socket.close();
      }
    };
  }, [matchId, mergeMessages, loadMessages]);

  const handleMessagesScroll = () => {
    const container = messagesContainerRef.current;

    if (!container) return;

    const distanceFromBottom =
      container.scrollHeight -
      container.scrollTop -
      container.clientHeight;

    shouldAutoScrollRef.current = distanceFromBottom < 100;
  };

  useEffect(() => {
    const container = messagesContainerRef.current;

    if (!container || !shouldAutoScrollRef.current) {
      return;
    }

    container.scrollTo({
      top: container.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  async function handleSendMessage() {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || sendingRef.current) {
      return;
    }

    sendingRef.current = true;
    setSending(true);
    setError("");

    try {
      const data = await sendChatMessage(
        matchId,
        trimmedMessage
      );

      shouldAutoScrollRef.current = true;
      mergeMessages([data.chat]);
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to send message."
      );
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  const connectionLabel = {
    connecting: "Connecting...",
    connected: "Live",
    reconnecting: "Reconnecting...",
  }[connectionStatus];

  const connectionColor = {
    connecting: "bg-yellow-400",
    connected: "bg-green-400",
    reconnecting: "bg-red-400",
  }[connectionStatus];

  return (
    <section className="flex min-w-0 flex-col overflow-hidden rounded-3xl border border-white/10 bg-card shadow-lg shadow-black/5">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 p-4">
        <div>
          <h2 className="text-lg font-bold text-white">
            Match Chat
          </h2>

          <p className="mt-1 text-xs text-muted">
            Chat with other cricket fans
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${connectionColor}`}
          />

          <span className="text-xs text-muted">
            {connectionLabel}
          </span>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={messagesContainerRef}
        onScroll={handleMessagesScroll}
        className="chat-scrollbar h-96 shrink-0 space-y-4 overflow-y-auto overscroll-contain p-4"
        aria-label="Match chat messages"
        aria-live="polite"
        aria-relevant="additions"
      >
        {loading && (
          <p className="text-center text-sm text-muted">
            Loading messages...
          </p>
        )}

        {!loading && messages.length === 0 && (
          <p className="text-center text-sm text-muted">
            No messages yet. Start the conversation!
          </p>
        )}

        {messages.map((item) => (
          <article
            key={item.id}
            className="rounded-xl bg-[#393E46] p-3"
          >
            <p className="mb-1 text-xs font-semibold text-[#DFD0B8]">
              {item.username}
            </p>

            <p className="break-words text-sm text-white">
              {item.message}
            </p>

            <p className="mt-2 text-right text-[10px] text-muted">
              {new Date(item.created_at).toLocaleTimeString()}
            </p>
          </article>
        ))}
      </div>

      {/* Error */}
      {error && (
        <p
          role="alert"
          className="px-4 py-2 text-sm text-red-400"
        >
          {error}
        </p>
      )}

      {/* Message Input */}
      <form
        className="flex gap-2 border-t border-white/10 p-3"
        onSubmit={(event) => {
          event.preventDefault();
          void handleSendMessage();
        }}
      >
        <input
          type="text"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Write a message..."
          maxLength={500}
          aria-label="Write a chat message"
          autoComplete="off"
          disabled={sending}
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#222831] px-3 py-2 text-sm text-white outline-none transition focus:border-accent disabled:opacity-50"
        />

        <button
          type="submit"
          disabled={!message.trim() || sending}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-dashboard transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-[#343a46] disabled:text-[#c0c6d1]"
        >
          {sending ? "Sending..." : "Send"}
        </button>
      </form>
    </section>
  );
}

export default ChatPanel;